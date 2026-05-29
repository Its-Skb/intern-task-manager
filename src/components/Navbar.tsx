/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CheckSquare, LogOut, BarChart2, Plus, Menu, X, ShieldAlert, Sparkles, LayoutDashboard } from 'lucide-react';
import { User as UserType } from '../types';

interface NavbarProps {
  user: UserType | null;
  onLogout: () => void;
  showStats: boolean;
  onToggleStats: () => void;
  onAddTask: () => void;
  tasksCount: number;
}

export default function Navbar({
  user,
  onLogout,
  showStats,
  onToggleStats,
  onAddTask,
  tasksCount
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!user) {
    return (
      <header id="guest-header" className="h-20 bg-white border-b border-slate-200 px-6 sm:px-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-200">
            T
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800">TaskFlow</h1>
        </div>
        <p className="text-xs font-semibold text-slate-400">Intern Edition</p>
      </header>
    );
  }

  // Common Navigation content
  const navLinks = (
    <nav className="space-y-1 w-full">
      <button
        id="btn-nav-board"
        onClick={() => setMobileMenuOpen(false)}
        className="w-full flex items-center space-x-3 bg-slate-100/80 text-indigo-600 px-4 py-3 rounded-xl font-semibold transition-all text-left"
      >
        <LayoutDashboard className="w-5 h-5 text-indigo-600 shrink-0" />
        <span className="flex-1">Task Board</span>
        <span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full text-[10px] font-bold">
          {tasksCount}
        </span>
      </button>

      <button
        id="btn-nav-analytics"
        onClick={() => {
          onToggleStats();
          setMobileMenuOpen(false);
        }}
        className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all text-left font-medium ${
          showStats 
            ? 'bg-slate-100/50 text-indigo-600 font-semibold' 
            : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
        }`}
      >
        <BarChart2 className="w-5 h-5 shrink-0" />
        <span>Analytics Bar</span>
        <span className="ml-auto w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce"></span>
      </button>
    </nav>
  );

  return (
    <>
      {/* 1. DESKTOP SIDEBAR: Shown on desktop/tablet only */}
      <aside 
        id="bento-desktop-sidebar" 
        className="hidden lg:flex w-64 bg-white border-r border-slate-200 flex-col p-6 space-y-8 sticky top-0 h-screen shrink-0"
      >
        {/* Branding Brand logo */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-200">
            T
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">TaskFlow</h1>
            <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest leading-none mt-0.5">Bento Slate theme</p>
          </div>
        </div>

        {/* Action button inside side */}
        <div className="pt-2">
          <button
            id="btn-sidebar-add-task"
            onClick={onAddTask}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3 px-4 rounded-xl font-bold text-sm shadow-lg shadow-indigo-200 flex items-center justify-center space-x-2 transition-transform active:scale-98"
          >
            <Plus className="w-4 h-4" />
            <span>New Stage Task</span>
          </button>
        </div>

        {/* Links */}
        <div className="flex-1 flex flex-col justify-between">
          {navLinks}

          {/* Connected metadata */}
          <div className="pt-4 border-t border-slate-100">
            <div className="p-4 bg-slate-50 rounded-2xl flex flex-col items-center text-center border border-slate-100">
              <div className="w-10 h-10 bg-indigo-100/80 rounded-full flex items-center justify-center text-indigo-600 mb-2">
                <Sparkles className="w-5 h-5" />
              </div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Session Key Auth</p>
              <p className="text-xs font-bold text-green-600 flex items-center mt-1">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5 animate-pulse"></span>
                Connected (JWT)
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Slate-950 User badge */}
        <div className="flex items-center space-x-3 p-2 bg-slate-900 rounded-2xl text-white mt-auto shadow-lg">
          <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center font-bold text-white shrink-0">
            {user.username.slice(0, 2).toUpperCase()}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-bold truncate leading-snug">{user.username}</p>
            <p className="text-[10px] text-slate-400 truncate leading-none">{user.email}</p>
          </div>
          <button
            id="btn-sidebar-logout"
            onClick={onLogout}
            className="p-1 text-slate-400 hover:text-red-400 transition-colors"
            title="Sign Out"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </aside>

      {/* 2. MOBILE HEADER: Top navigation on layout grid for mobile/tablet screen viewports */}
      <header 
        id="bento-mobile-header" 
        className="lg:hidden h-20 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-40 backdrop-blur-md"
      >
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-200">
            T
          </div>
          <h1 className="text-lg font-bold tracking-tight text-slate-800">TaskFlow</h1>
        </div>

        <div className="flex items-center space-x-3">
          <button
            id="btn-mobile-add-task"
            onClick={onAddTask}
            className="bg-indigo-600 text-white p-2.5 rounded-xl shadow-md transition-all active:scale-95"
            title="Create Task"
          >
            <Plus className="w-4 h-4" />
          </button>
          
          <button
            id="btn-mobile-menu"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2.5 text-slate-600 hover:text-slate-900 bg-slate-50 border border-slate-200 rounded-xl transition-all"
            aria-label="Toggle navigation drawer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Slide Over */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex" id="mobile-sidebar-drawer">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" 
            onClick={() => setMobileMenuOpen(false)}
          />

          <div className="relative flex flex-col w-full max-w-xs bg-white h-full p-6 space-y-6 shadow-2xl animate-slide-in">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
                  T
                </div>
                <span className="font-bold text-slate-800">TaskFlow Settings</span>
              </div>
              <button 
                onClick={() => setMobileMenuOpen(false)}
                className="text-slate-400 p-1 bg-slate-50 border border-slate-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 flex flex-col justify-between">
              {navLinks}

              <div className="space-y-4">
                {/* Mobile version authentication state connection */}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-center">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Connection</p>
                  <p className="text-xs font-bold text-green-600 flex items-center justify-center mt-1">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5 animate-pulse"></span>
                    Connected (JWT)
                  </p>
                </div>

                {/* Mobile User Profile badge container */}
                <div className="flex items-center space-x-3 p-2 bg-slate-900 rounded-xl text-white">
                  <div className="w-8 h-8 rounded-lg bg-indigo-505 bg-indigo-500 flex items-center justify-center font-bold text-xs shrink-0">
                    {user.username.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-xs font-bold truncate leading-none">{user.username}</p>
                    <p className="text-[9px] text-slate-400 truncate mt-0.5 leading-none">{user.email}</p>
                  </div>
                  <button
                    id="btn-mobile-drawer-logout"
                    onClick={onLogout}
                    className="p-1 text-slate-400 hover:text-red-400 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
