/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Calendar, Edit3, Trash2, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Task, TaskStage } from '../types';
import { motion } from 'motion/react';

interface TaskCardProps {
  key?: string | number;
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onUpdateStage: (id: string, nextStage: TaskStage) => void;
}

export default function TaskCard({
  task,
  onEdit,
  onDelete,
  onUpdateStage
}: TaskCardProps) {
  const { id, title, description, stage, createdAt } = task;

  // Format readable time
  const formattedDate = new Date(createdAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  // Unique status badge to assign automatically based on title or ID hashes
  const isHighPriority = title.toLowerCase().includes('high') || title.toLowerCase().includes('urgent') || id.charCodeAt(0) % 3 === 0;

  const getStageButtons = () => {
    switch (stage) {
      case 'todo':
        return (
          <div className="flex w-full items-center justify-end gap-1">
            <button
              id={`btn-move-right-${id}`}
              onClick={(e) => {
                e.stopPropagation();
                onUpdateStage(id, 'in-progress');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-indigo-600 hover:text-white hover:bg-indigo-600 border border-slate-200 hover:border-indigo-600 rounded-xl transition-all"
              title="Start Task"
            >
              <span>Start</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        );
      case 'in-progress':
        return (
          <div className="flex w-full items-center justify-between gap-2.5">
            <button
              id={`btn-move-left-${id}`}
              onClick={(e) => {
                e.stopPropagation();
                onUpdateStage(id, 'todo');
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all"
              title="Return to Todo"
            >
              <ArrowLeft className="h-3 w-3" />
              <span>Back</span>
            </button>
            <button
              id={`btn-move-right-${id}`}
              onClick={(e) => {
                e.stopPropagation();
                onUpdateStage(id, 'done');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-all shadow-sm shadow-indigo-100"
              title="Complete Task"
            >
              <span>Complete</span>
              <CheckCircle2 className="h-3 w-3" />
            </button>
          </div>
        );
      case 'done':
        return (
          <div className="flex w-full items-center justify-between gap-1">
            <button
              id={`btn-move-left-${id}`}
              onClick={(e) => {
                e.stopPropagation();
                onUpdateStage(id, 'in-progress');
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.2 text-[10px] font-bold text-amber-700 hover:text-amber-800 hover:bg-amber-50 border border-slate-200 hover:border-amber-200 rounded-xl transition-all"
              title="Resume Task"
            >
              <ArrowLeft className="h-3 w-3" />
              <span>Resume</span>
            </button>
            <span className="inline-flex items-center text-green-600 font-bold text-[10px] tracking-wide uppercase">
              Done Active
            </span>
          </div>
        );
    }
  };

  // Stage-based class names to capture Bento grid specificity styles
  let cardClass = "bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-indigo-300 transition-all cursor-pointer group flex flex-col justify-between h-auto hover:shadow-md";
  if (stage === 'in-progress') {
    cardClass = "bg-white p-5 rounded-2xl border-2 border-indigo-100 shadow-md ring-4 ring-indigo-50/50 hover:border-indigo-300 transition-all cursor-pointer group flex flex-col justify-between h-auto";
  } else if (stage === 'done') {
    cardClass = "bg-slate-100/50 p-5 rounded-2xl border border-slate-200 grayscale opacity-75 hover:opacity-100 hover:grayscale-0 transition-all cursor-pointer group flex flex-col justify-between h-auto";
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.2 }}
      id={`task-card-${id}`}
      className={cardClass}
    >
      <div>
        {/* Top Priority Badge and ID marker */}
        <div className="flex justify-between items-start mb-3">
          {stage === 'done' ? (
            <span className="bg-green-100 text-green-600 px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wider">
              Completed
            </span>
          ) : isHighPriority ? (
            <span className="bg-orange-100 text-orange-600 px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wider">
              High Priority
            </span>
          ) : (
            <span className="bg-blue-100 text-blue-600 px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wider">
              Task Deliverable
            </span>
          )}
          <span className="text-[10px] font-bold text-slate-400 font-mono">
            ID: {id}
          </span>
        </div>

        {/* Title */}
        <h4 className={`font-bold text-slate-800 mb-2 leading-snug tracking-tight text-sm break-words transition-colors md:group-hover:text-indigo-600 ${
          stage === 'done' ? 'line-through text-slate-500' : ''
        }`}>
          {title}
        </h4>

        {/* Description text */}
        <p className="text-xs text-slate-500 mb-4 line-clamp-3 overflow-hidden whitespace-pre-wrap break-words">
          {description || <span className="text-slate-300 italic">No instructions description provided</span>}
        </p>

        {/* Dynamic active status indicators with simulated bar inside in-progress stage */}
        {stage === 'in-progress' && (
          <div className="w-full bg-slate-100 h-1 rounded-full mb-4 overflow-hidden">
            <div className="bg-indigo-600 h-full w-[65%] animate-pulse"></div>
          </div>
        )}
      </div>

      {/* Card utilities and triggers footer */}
      <div className="border-t border-slate-50 pt-4 mt-auto">
        
        {/* Date and actions container */}
        <div className="flex items-center justify-between gap-4 mb-3">
          <div className="flex items-center text-slate-400 text-[10px] font-bold">
            <Calendar className="w-3.5 h-3.5 mr-1 text-slate-300 shrink-0" />
            <span>{formattedDate}</span>
          </div>

          {/* Quick interactive parameters */}
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              id={`btn-edit-task-${id}`}
              onClick={(e) => {
                e.stopPropagation();
                onEdit(task);
              }}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              title="Edit Task"
            >
              <Edit3 className="h-3.5 w-3.5" />
            </button>
            <button
              id={`btn-delete-task-${id}`}
              onClick={(e) => {
                e.stopPropagation();
                onDelete(id);
              }}
              className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-55 lg:hover:bg-red-50 rounded-lg transition-colors"
              title="Delete Task"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Action Movement controls */}
        <div className="flex items-center mt-1 pt-1 border-t border-slate-50/60">
          {getStageButtons()}
        </div>

      </div>
    </motion.div>
  );
}
