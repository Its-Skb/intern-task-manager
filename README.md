# InternTask - Full-Stack Task Manager App

A visual stage-based Board Task Manager designed with complete user authentication, secure persistence layers, real-time query metrics, and responsive, custom element layout controls.

---

## 🚀 Key Features

### 🔐 Full-Stack Authentication
* **Registration & Sign In**: Unique email address registration with automated client-side valid email schema filters.
* **Password Encryption**: Full native salting and hashing utilizing `bcryptjs` for secure password storage.
* **JWT Issuance**: Secure session tokens generated on server logins and automatically validated via authorization Bearer header tokens.

### 📋 Custom Stages & Item Boards
* **Life-cycle columns**: Smooth workflows spanning **To Do**, **In Progress**, and **Done** columns.
* **CRUD Mechanics**: Real-time creating new items, editing titles or descriptions, updating stages, and deleting.
* **Stage Swaps**: Instant board transitions using fast side navigation (with immediate rollbacks if requests are disrupted).

### 🔍 Intuitive Search & Metrics
* **Dynamic Search**: High-speed real-time search filtering instantly looking through titles and detailed notes.
*  **Collapsible Live Analytics Panel**: Detailed statistics covering total, pending, ongoing, completed tasks, and exact completion rates.

---

## 🛠️ Technological Architecture & Decisions

### 1. Frontend: React 19 + Vite + Tailwind CSS
* **Tailwind CSS Utility Style**: Highly responsive display density and typography custom grids configured cleanly.
* **Animation System**: Utilizing `motion/react` (Framer Motion v12) to handle layout transitions when task stages update.
* **SVG Vector Packs**: Incorporates lightweight Lucide vector icons for clear accessible tags.

### 2. Backend API: Express.js (TypeScript) + tsx
* **Module Execution**: Pure, unified Node.js TypeScript compilation using `esbuild` for CJS production single-target formats.
* **CORS and Asset Proxying**: Vite running in middleware container modes during development, transitioning to fast static asset serving (`/dist`) in production.

### 3. Database: File-System Persistence (`db.json`)
* **Technical Decision**: The database utilizes automated JSON file-system reads and writes. It avoids heavy unrequested AWS RDS or SQL daemon initialization. The database automatically synchronizes memory states back onto `/db.json` during write operations.
* **Scalable Frameworks**: The APIs are decoupled from schema engines, allowing immediate replacement with Firestore or SQL frameworks if requirements expand.

---

## 💡 Technical Decisions & Trade-offs

| Aspect | Choosen Strategy | Trade-off / Rationale |
| :--- | :--- | :--- |
| **Auth Strategy** | Stateless JWT (Bearer style) | Extremely light load on memory, avoids maintaining server states inside scaling container instances. |
| **Database** | File-backed JSON (`db.json`) | Allows zero-setup execution. The application loads database records directly in memory and writes back on alteration. While highly performant for low-to-medium datasets, concurrent high volumes should transition to PostgreSQL or SQL databases. |
| **Password Hashing** | Pure JS `bcryptjs` | Chosen over native `bcrypt` binary packages. It guarantees complete cross-platform execution, preventing common installation errors during deployment pipeline compilations. |
| **Animations** | Framer Motion (Layout-Only) | Micro-interactions are kept compact. Staggered card transitions are rendered visually without bogging down rendering cycles on cheaper client devices. |

---

## 💻 Local Setup & Execution Guide

### Prerequisites
* **Node.js**: `v20.x` or newer
* **npm**: `v10.x` or newer

### Installation
1. Install project dependencies:
   ```bash
   npm install
   ```
2. Run standard development mode (starts Express backend + Vite client middleware on port 3000):
   ```bash
   npm run dev
   ```

### Production Build & Deploy
1. Compile frontend client and CJS backend bundles:
   ```bash
   npm run build
   ```
2. Start the production instance:
   ```bash
   npm run start
   ```

---

## 📝 Assumptions Made
* All task fields except titles are optional (blank descriptions are rendered with subtle fallback prose).
* Tasks created by users are private and securely filtered out of other users' boards on the backend layer.
* Local storage contains basic session hashes to enable persistent logins when pages are updated or restarted.
