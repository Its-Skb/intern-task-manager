/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import StatsSection from './components/StatsSection';
import TaskBoard from './components/TaskBoard';
import TaskModal from './components/TaskModal';
import AuthForm from './components/AuthForm';
import { Task, User, TaskStage } from './types';
import { LayoutGrid, AlertCircle, RefreshCw, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // Session authentication states
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('it_token'));
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('it_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Task list and loader states
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  // Layout UI states
  const [showStats, setShowStats] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Authenticate and fetch logged user state on initial mount
  const verifySession = useCallback(async (authToken: string) => {
    setIsLoading(true);
    setGlobalError(null);
    try {
      const resp = await fetch('/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      if (!resp.ok) {
        throw new Error('Session expired');
      }
      const userData = await resp.json();
      setUser(userData);
      localStorage.setItem('it_user', JSON.stringify(userData));
      
      // Fetch initial tasks
      await fetchTasks(authToken);
    } catch (err) {
      // Clear invalid session state
      handleLogout();
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      verifySession(token);
    }
  }, [token, verifySession]);

  // Handle successful login or registration
  const handleAuthSuccess = (newToken: string, newUser: User) => {
    localStorage.setItem('it_token', newToken);
    localStorage.setItem('it_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    fetchTasks(newToken);
  };

  // Perform logout cleansing
  const handleLogout = () => {
    localStorage.removeItem('it_token');
    localStorage.removeItem('it_user');
    setToken(null);
    setUser(null);
    setTasks([]);
    setGlobalError(null);
  };

  // REST API operation handlers
  const fetchTasks = async (authToken: string) => {
    setIsSyncing(true);
    try {
      const resp = await fetch('/api/tasks', {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      if (!resp.ok) {
        throw new Error('Failed to retrieve tasks.');
      }
      const userTasks = await resp.json();
      setTasks(userTasks);
      setGlobalError(null);
    } catch (err: any) {
      setGlobalError(err.message || 'Error occurred while loading tasks.');
    } finally {
      setIsSyncing(false);
    }
  };

  const reloadTasks = () => {
    if (token) {
      fetchTasks(token);
    }
  };

  // Handler for Modal submissions
  const handleModalSubmit = async (title: string, description: string, stage: TaskStage) => {
    if (!token) return;
    setIsSaving(true);
    try {
      const isEditing = !!taskToEdit;
      const url = isEditing ? `/api/tasks/${taskToEdit.id}` : '/api/tasks';
      const method = isEditing ? 'PUT' : 'POST';

      const resp = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, description, stage })
      });

      const data = await resp.json();

      if (!resp.ok) {
        throw new Error(data.error || 'Server error while saving task.');
      }

      // Optimistically update or append the local states for direct fast feedback
      if (isEditing) {
        setTasks(prev => prev.map(t => (t.id === data.id ? data : t)));
      } else {
        setTasks(prev => [...prev, data]);
      }
      setGlobalError(null);
    } catch (err: any) {
      throw new Error(err.message || 'Failed to modify task.');
    } finally {
      setIsSaving(false);
    }
  };

  // Fast direct update for moving columns
  const handleUpdateStage = async (id: string, nextStage: TaskStage) => {
    if (!token) return;
    
    // Save previous state for rollback if server requests fail
    const previousTasks = [...tasks];
    
    // Optimistic update for high-speed feel
    setTasks(prev =>
      prev.map(t => (t.id === id ? { ...t, stage: nextStage, updatedAt: new Date().toISOString() } : t))
    );

    try {
      const resp = await fetch(`/api/tasks/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ stage: nextStage })
      });

      if (!resp.ok) {
        throw new Error('Could not persist stage update.');
      }
      const updated = await resp.json();
      // Ensure local state matches precise modified timestamp from server
      setTasks(prev => prev.map(t => (t.id === id ? updated : t)));
    } catch (err) {
      // Rollback on issues
      setTasks(previousTasks);
      setGlobalError('Failed to alter task stage. Rolled back.');
    }
  };

  // Trigger Edit modal config
  const handleOpenEditModal = (task: Task) => {
    setTaskToEdit(task);
    setIsModalOpen(true);
  };

  const handleOpenCreateModal = () => {
    setTaskToEdit(null);
    setIsModalOpen(true);
  };

  // Delete handler with safety prompt
  const handleDeleteTask = async (id: string) => {
    if (!token) return;
    
    const taskToDelete = tasks.find(t => t.id === id);
    const confirmDelete = window.confirm(
      `Are you sure you want to delete the task "${taskToDelete?.title || 'this task'}"?`
    );
    if (!confirmDelete) return;

    try {
      const resp = await fetch(`/api/tasks/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!resp.ok) {
        throw new Error('Failed to delete task.');
      }

      setTasks(prev => prev.filter(t => t.id !== id));
      setGlobalError(null);
    } catch (err: any) {
      setGlobalError(err.message || 'Error deleting task.');
    }
  };

  // Math calculated stats for bottom bar
  const totalTasks = tasks.length;
  const doneTasks = tasks.filter(t => t.stage === 'done').length;
  const donePercentage = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  return (
    <div 
      id="task-manager-app" 
      className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col lg:flex-row selection:bg-indigo-100 overflow-hidden"
    >
      
      {/* Dynamic responsive Navigation Sidebar/Drawer */}
      <Navbar
        user={user}
        onLogout={handleLogout}
        showStats={showStats}
        onToggleStats={() => setShowStats(!showStats)}
        onAddTask={handleOpenCreateModal}
        tasksCount={tasks.length}
      />

      {/* Main Section Canvas (Fullheight scroll wrapper) */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto lg:h-screen">
        
        {/* Dynamic header - displayed only when logged in */}
        {user && (
          <header className="h-20 bg-white border-b border-slate-200 px-6 sm:px-8 flex items-center justify-between shrink-0">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-850 tracking-tight text-slate-800">Summer Intern Project</h2>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">Tasks across the lifecycle of the assignment</p>
            </div>
            
            <div className="flex items-center space-x-4 shrink-0">
              <button
                id="btn-workspace-add"
                onClick={handleOpenCreateModal}
                className="hidden sm:inline-flex bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-md shadow-indigo-100 items-center space-x-2 transition-all active:scale-98"
              >
                <Plus className="w-4 h-4" />
                <span>New Task</span>
              </button>
            </div>
          </header>
        )}

        {/* Content body padding */}
        <main className="flex-1 p-6 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
          
          {/* Unauthenticated Mode: Centered Auth Setup panel */}
          {!user ? (
            <div className="flex items-center justify-center py-12 md:py-20">
              <AuthForm onAuthSuccess={handleAuthSuccess} />
            </div>
          ) : (
            <>
              {/* Global Error Alerts */}
              {globalError && (
                <div 
                  id="general-error-banner" 
                  className="bg-red-50 border border-red-100 p-4 rounded-2xl text-xs text-red-650 font-medium flex items-start gap-2.5 animate-shake text-red-700"
                >
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-red-500" />
                  <p className="flex-1">{globalError}</p>
                  <button
                    className="text-[11px] text-red-700 underline font-black"
                    onClick={() => setGlobalError(null)}
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {/* Stats bento layout (collapsible) */}
              <AnimatePresence>
                {showStats && <StatsSection tasks={tasks} />}
              </AnimatePresence>

              {/* Kanban Stage board stack column view */}
              {isLoading ? (
                <div 
                  id="workspace-loader" 
                  className="flex flex-col items-center justify-center py-20 bg-white border border-slate-200 rounded-3xl shadow-xs"
                >
                  <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin mb-3" />
                  <p className="text-sm font-semibold text-slate-600">Verifying security token sessions...</p>
                </div>
              ) : (
                <TaskBoard
                  tasks={tasks}
                  onEditTask={handleOpenEditModal}
                  onDeleteTask={handleDeleteTask}
                  onUpdateStage={handleUpdateStage}
                  onRefresh={reloadTasks}
                  isSyncing={isSyncing}
                />
              )}

              {/* Creation modal popup overlay dialog */}
              <TaskModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleModalSubmit}
                taskToEdit={taskToEdit}
                isSaving={isSaving}
              />
            </>
          )}

        </main>

        {/* Bento Stats Footer (Logged In only) */}
        {user && (
          <footer className="h-14 bg-white border-t border-slate-200 px-6 sm:px-8 flex items-center justify-between text-[11px] text-slate-500 font-semibold shrink-0">
            <div className="flex items-center space-x-6">
              <div className="flex items-center">
                <span className="font-bold text-slate-700 mr-1.5">Total Board Tasks:</span> {totalTasks}
              </div>
              <div className="flex items-center">
                <span className="font-bold text-slate-700 mr-1.5">Done Tasks Rate:</span> {donePercentage}%
              </div>
            </div>
            
            <div className="flex items-center space-x-1.5 uppercase tracking-wider text-[9px] text-slate-400 font-bold">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse shrink-0"></span>
              <span>Server Region: Cloud-Run-Active</span>
            </div>
          </footer>
        )}

      </div>

    </div>
  );
}
