/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BarChart3, Clock, CheckCircle2, AlertCircle, Percent } from 'lucide-react';
import { Task } from '../types';
import { motion } from 'motion/react';

interface StatsSectionProps {
  tasks: Task[];
}

export default function StatsSection({ tasks }: StatsSectionProps) {
  const total = tasks.length;
  const todoCount = tasks.filter(t => t.stage === 'todo').length;
  const inProgressCount = tasks.filter(t => t.stage === 'in-progress').length;
  const doneCount = tasks.filter(t => t.stage === 'done').length;
  
  const completionPercentage = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  const statCards = [
    {
      id: "stat-total",
      label: "Total Tasks",
      value: total,
      icon: BarChart3,
      color: "indigo",
      bgClass: "bg-indigo-50 border-indigo-100",
      iconClass: "text-indigo-600 bg-indigo-50"
    },
    {
      id: "stat-todo",
      label: "To Do",
      value: todoCount,
      icon: AlertCircle,
      color: "slate",
      bgClass: "bg-slate-50 border-slate-100",
      iconClass: "text-slate-600 bg-slate-50"
    },
    {
      id: "stat-progress",
      label: "In Progress",
      value: inProgressCount,
      icon: Clock,
      color: "amber",
      bgClass: "bg-amber-50 border-amber-100",
      iconClass: "text-amber-600 bg-amber-50"
    },
    {
      id: "stat-done",
      label: "Completed",
      value: doneCount,
      icon: CheckCircle2,
      color: "emerald",
      bgClass: "bg-emerald-50 border-emerald-100",
      iconClass: "text-emerald-600 bg-emerald-50"
    },
    {
      id: "stat-completion",
      label: "Completion",
      value: `${completionPercentage}%`,
      icon: Percent,
      color: "violet",
      bgClass: "bg-violet-50 border-violet-100",
      iconClass: "text-violet-600 bg-violet-50"
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8"
      id="stats-panel"
    >
      {statCards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            id={card.id}
            key={card.id}
            className={`p-4 rounded-xl border ${card.bgClass} flex flex-col justify-between transition-all shadow-xs`}
          >
            <div className="flex items-center justify-between gap-1.5 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                {card.label}
              </span>
              <div className={`p-1.5 rounded-lg ${card.iconClass}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div>
              <span className="text-2xl font-bold tracking-tight text-gray-900">
                {card.value}
              </span>
            </div>
          </div>
        );
      })}
    </motion.div>
  );
}
