/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Search, FolderOpen, RefreshCw } from 'lucide-react';
import { Task, TaskStage } from '../types';
import TaskCard from './TaskCard';
import { motion, AnimatePresence } from 'motion/react';

interface TaskBoardProps {
  tasks: Task[];
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onUpdateStage: (id: string, nextStage: TaskStage) => void;
  onRefresh: () => void;
  isSyncing: boolean;
}

interface ColumnConfig {
  id: TaskStage;
  title: string;
  badgeBg: string;
  badgeText: string;
  dotClass: string;
}

export default function TaskBoard({
  tasks,
  onEditTask,
  onDeleteTask,
  onUpdateStage,
  onRefresh,
  isSyncing
}: TaskBoardProps) {
  const [searchQuery, setSearchQuery] = useState('');

  // Filtering based on search query
  const filteredTasks = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return tasks;
    return tasks.filter(
      task =>
        task.title.toLowerCase().includes(query) ||
        (task.description && task.description.toLowerCase().includes(query))
    );
  }, [tasks, searchQuery]);

  // Group columns configuration inside the Bento system
  const columns: ColumnConfig[] = [
    {
      id: 'todo',
      title: 'Todo',
      badgeBg: 'bg-slate-200',
      badgeText: 'text-slate-600',
      dotClass: 'w-3 h-3 bg-slate-300 rounded-full'
    },
    {
      id: 'in-progress',
      title: 'In Progress',
      badgeBg: 'bg-indigo-100',
      badgeText: 'text-indigo-600',
      dotClass: 'w-3 h-3 bg-indigo-500 rounded-full shadow-[0_0_8px_rgba(79,70,229,0.5)]'
    },
    {
      id: 'done',
      title: 'Done',
      badgeBg: 'bg-green-100',
      badgeText: 'text-green-600',
      dotClass: 'w-3 h-3 bg-green-500 rounded-full'
    }
  ];

  return (
    <div className="flex flex-col gap-6" id="board-container">
      
      {/* 1. UTILITY SEARCH & REFRESH ROW: Framed cleanly in Bento card block */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div className="relative w-full sm:max-w-md">
          <span className="absolute inset-y-0 left-3.5 flex items-center text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input 
            type="text" 
            id="search-tasks"
            placeholder="Search tasks or descriptions..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none"
          />
        </div>

        <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto justify-end">
          <span className="text-xs text-slate-500 font-bold tracking-tight">
            {searchQuery
              ? `Filtered matches: ${filteredTasks.length} / ${tasks.length} total`
              : `${tasks.length} active tasks synced`}
          </span>
          
          <button
            id="btn-sync-board"
            onClick={onRefresh}
            disabled={isSyncing}
            className={`p-2.5 hover:bg-slate-50 rounded-xl border border-slate-200 text-slate-500 transition-all active:scale-95 disabled:opacity-50 ${
              isSyncing ? 'animate-spin text-indigo-600 border-indigo-200 bg-indigo-50/20' : ''
            }`}
            title="Sync Tasks"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. BENTO STAGE COLUMNS GRID */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-10" id="kanban-grid">
        {columns.map(column => {
          const columnTasks = filteredTasks.filter(t => t.stage === column.id);

          return (
            <div
              key={column.id}
              id={`column-${column.id}`}
              className="flex flex-col space-y-4"
            >
              {/* Column header with custom bento-dot metrics */}
              <div className="flex items-center justify-between mb-1 py-1.5 px-1">
                <div className="flex items-center space-x-2.5">
                  <span className={column.dotClass}></span>
                  <h3 className="font-bold text-slate-700 uppercase tracking-widest text-xs">
                    {column.title}
                  </h3>
                  <span className={`${column.badgeBg} ${column.badgeText} px-2 py-0.5 rounded-full text-[10px] font-bold`}>
                    {columnTasks.length}
                  </span>
                </div>
              </div>

              {/* Stack items section */}
              <div className="flex flex-col gap-4 overflow-y-auto max-h-[660px] pr-1 scrollbar-thin">
                <AnimatePresence mode="popLayout">
                  {columnTasks.length > 0 ? (
                    columnTasks.map(task => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onEdit={onEditTask}
                        onDelete={onDeleteTask}
                        onUpdateStage={onUpdateStage}
                      />
                    ))
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className="flex flex-col items-center justify-center py-12 px-6 bg-white/40 border border-dashed border-slate-200 rounded-2xl min-h-[140px] text-center"
                    >
                      <FolderOpen className="h-6 w-6 text-slate-300 mb-2 shrink-0" />
                      <p className="text-xs font-semibold text-slate-500">No tasks in {column.title}</p>
                      {searchQuery && (
                        <p className="text-[10px] text-slate-400 mt-1">Refine your search term</p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
      </section>

    </div>
  );
}
