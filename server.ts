/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createServer as createViteServer } from 'vite';

interface DB {
  users: Array<any>;
  tasks: Array<any>;
}

const DB_FILE = path.join(process.cwd(), 'db.json');
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-task-manager-dev-key';

// Ensure the local database file exists
function readDB(): DB {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const initial: DB = { users: [], tasks: [] };
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading index database:', err);
    return { users: [], tasks: [] };
  }
}

function writeDB(db: DB) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing to index database:', err);
  }
}

interface AuthenticatedRequest extends Request {
  userId?: string;
  userEmail?: string;
}

// Authentication middleware
const authMiddleware = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Access denied. Please log in first.' });
    return;
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; email: string };
    req.userId = decoded.userId;
    req.userEmail = decoded.email;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Session expired or invalid token. Please login again.' });
  }
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for parsing requests
  app.use(express.json());

  // Ensure DB gets initialized
  readDB();

  // --- API ROUTES ---

  // Health check
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // Auth: Register
  app.post('/api/auth/register', async (req: Request, res: Response) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      res.status(400).json({ error: 'All fields (username, email, password) are required.' });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters long.' });
      return;
    }

    const db = readDB();
    const normalizedEmail = email.toLowerCase().trim();

    const userExists = db.users.find(u => u.email === normalizedEmail);
    if (userExists) {
      res.status(400).json({ error: 'A user with this email already exists.' });
      return;
    }

    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const newUser = {
        id: Math.random().toString(36).substring(2, 15),
        username: username.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        createdAt: new Date().toISOString()
      };

      db.users.push(newUser);
      writeDB(db);

      const token = jwt.sign({ userId: newUser.id, email: newUser.email }, JWT_SECRET, {
        expiresIn: '7d'
      });

      res.status(201).json({
        token,
        user: {
          id: newUser.id,
          username: newUser.username,
          email: newUser.email
        }
      });
    } catch (err) {
      res.status(500).json({ error: 'Internal server error while creating user.' });
    }
  });

  // Auth: Login
  app.post('/api/auth/login', async (req: Request, res: Response) => {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const db = readDB();
    const normalizedEmail = email.toLowerCase().trim();
    const user = db.users.find(u => u.email === normalizedEmail);

    if (!user) {
      res.status(400).json({ error: 'Invalid email or password.' });
      return;
    }

    try {
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        res.status(400).json({ error: 'Invalid email or password.' });
        return;
      }

      const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, {
        expiresIn: '7d'
      });

      res.json({
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email
        }
      });
    } catch (err) {
      res.status(500).json({ error: 'Internal server error during login.' });
    }
  });

  // Auth: Get current user
  app.get('/api/auth/me', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const db = readDB();
    const user = db.users.find(u => u.id === req.userId);

    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    res.json({
      id: user.id,
      username: user.username,
      email: user.email
    });
  });

  // Tasks: Get user tasks
  app.get('/api/tasks', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const db = readDB();
    const userTasks = db.tasks.filter(t => t.userId === req.userId);
    res.json(userTasks);
  });

  // Tasks: Create a task
  app.post('/api/tasks', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const { title, description, stage } = req.body;

    if (!title || !title.trim()) {
      res.status(400).json({ error: 'Task title is required.' });
      return;
    }

    const validStages = ['todo', 'in-progress', 'done'];
    const confirmedStage = stage && validStages.includes(stage) ? stage : 'todo';

    const db = readDB();
    const timestamp = new Date().toISOString();
    const newTask = {
      id: Math.random().toString(36).substring(2, 11),
      title: title.trim(),
      description: (description || '').trim(),
      stage: confirmedStage,
      userId: req.userId,
      createdAt: timestamp,
      updatedAt: timestamp
    };

    db.tasks.push(newTask);
    writeDB(db);

    res.status(201).json(newTask);
  });

  // Tasks: Update a task
  app.put('/api/tasks/:id', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const { title, description, stage } = req.body;

    const db = readDB();
    const taskIndex = db.tasks.findIndex(t => t.id === id);

    if (taskIndex === -1) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }

    const task = db.tasks[taskIndex];

    // Ensure the task belongs to the authenticated user
    if (task.userId !== req.userId) {
      res.status(403).json({ error: 'Not authorized to modify this task.' });
      return;
    }

    const validStages = ['todo', 'in-progress', 'done'];
    
    if (title !== undefined) {
      if (!title.trim()) {
        res.status(400).json({ error: 'Task title cannot be empty.' });
        return;
      }
      task.title = title.trim();
    }

    if (description !== undefined) {
      task.description = description.trim();
    }

    if (stage !== undefined) {
      if (!validStages.includes(stage)) {
        res.status(400).json({ error: 'Invalid task stage. Must be todo, in-progress, or done.' });
        return;
      }
      task.stage = stage;
    }

    task.updatedAt = new Date().toISOString();
    db.tasks[taskIndex] = task;
    writeDB(db);

    res.json(task);
  });

  // Tasks: Delete a task
  app.delete('/api/tasks/:id', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;

    const db = readDB();
    const taskIndex = db.tasks.findIndex(t => t.id === id);

    if (taskIndex === -1) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }

    const task = db.tasks[taskIndex];

    // Ensure the task belongs to the authenticated user
    if (task.userId !== req.userId) {
      res.status(403).json({ error: 'Not authorized to delete this task.' });
      return;
    }

    db.tasks.splice(taskIndex, 1);
    writeDB(db);

    res.json({ message: 'Task deleted successfully.', id });
  });

  // --- COMPATIBILITY WITH VITE / ASSET SERVING ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start full-stack server:', err);
});
