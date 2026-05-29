/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Save, PlusCircle, Bookmark } from 'lucide-react';
import { Task, TaskStage } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (title: string, description: string, stage: TaskStage) => Promise<void>;
  taskToEdit?: Task | null;
  isSaving: boolean;
}

export default function TaskModal({
  isOpen,
  onClose,
  onSubmit,
  taskToEdit = null,
  isSaving
}: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [stage, setStage] = useState<TaskStage>('todo');
  const [errorMsg, setErrorMsg] = useState('');

  // Synchronize component state with the task to edit
  useEffect(() => {
    if (taskToEdit) {
      setTitle(taskToEdit.title);
      setDescription(taskToEdit.description);
      setStage(taskToEdit.stage);
    } else {
      setTitle('');
      setDescription('');
      setStage('todo');
    }
    setErrorMsg('');
  }, [taskToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!title.trim()) {
      setErrorMsg('Task title is required.');
      return;
    }

    try {
      await onSubmit(title.trim(), description.trim(), stage);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred while saving.');
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto px-4" id="task-modal">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-gray-900/60 backdrop-blur-xs"
        />

        {/* Modal Content container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl border border-gray-100 p-6 z-10"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
                <Bookmark className="h-4 w-4" />
              </div>
              <h3 className="text-base font-bold text-gray-950">
                {taskToEdit ? 'Modify Task Details' : 'Create New Task'}
              </h3>
            </div>
            <button
              id="btn-close-modal"
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 hover:bg-gray-50 p-1.5 rounded-lg transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            
            {/* Error Message */}
            {errorMsg && (
              <div id="modal-error-alert" className="p-3 text-xs bg-red-50 border border-red-100 text-red-600 rounded-xl font-medium">
                {errorMsg}
              </div>
            )}

            {/* Title field */}
            <div>
              <label htmlFor="input-task-title" className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                id="input-task-title"
                type="text"
                className="block w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2.5 text-sm text-gray-950 placeholder-gray-400 focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all outline-none"
                placeholder="Bring assignment to client..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={100}
                required
              />
            </div>

            {/* Description textarea */}
            <div>
              <label htmlFor="input-task-desc" className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                Description
              </label>
              <textarea
                id="input-task-desc"
                className="block w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2.5 text-sm text-gray-950 placeholder-gray-400 focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all outline-none"
                placeholder="Give details about task objectives..."
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={1000}
              />
            </div>

            {/* Stage segment selection */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                Lifecycle Stage
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['todo', 'in-progress', 'done'] as TaskStage[]).map((stg) => {
                  const labels: Record<TaskStage, string> = {
                    'todo': 'To Do',
                    'in-progress': 'In Progress',
                    'done': 'Done'
                  };
                  const isActive = stage === stg;
                  return (
                    <button
                      key={stg}
                      id={`btn-select-stage-${stg}`}
                      type="button"
                      onClick={() => setStage(stg)}
                      className={`py-2 px-3 border rounded-xl text-xs font-semibold tracking-wide transition-all ${
                        isActive
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-xs'
                          : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      {labels[stg]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Form actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
              <button
                id="btn-cancel-modal"
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
                disabled={isSaving}
              >
                Cancel
              </button>
              
              <button
                id="btn-submit-modal"
                type="submit"
                className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm px-4 py-2 rounded-xl transition-all shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50"
                disabled={isSaving}
              >
                {isSaving ? (
                  <span className="flex items-center gap-1.5">
                    <span className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    <span>Saving...</span>
                  </span>
                ) : (
                  <>
                    {taskToEdit ? <Save className="h-4 w-4" /> : <PlusCircle className="h-4 w-4" />}
                    <span>{taskToEdit ? 'Save Changes' : 'Create Task'}</span>
                  </>
                )}
              </button>
            </div>

          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
