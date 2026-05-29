/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mail, Lock, User, SquarePlay, KeyRound, AlertTriangle } from 'lucide-react';
import { motion } from 'motion/react';

interface AuthFormProps {
  onAuthSuccess: (token: string, user: { id: string; email: string; username: string }) => void;
}

export default function AuthForm({ onAuthSuccess }: AuthFormProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [validationErrors, setValidationErrors] = useState<{ [key: string]: string }>({});

  const toggleAuthMode = () => {
    setIsLogin(!isLogin);
    setErrorMsg('');
    setValidationErrors({});
    setPassword('');
    setConfirmPassword('');
  };

  const validateForm = () => {
    const errors: { [key: string]: string } = {};

    if (!email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Please provide a valid email format.';
    }

    if (!isLogin && !username.trim()) {
      errors.username = 'Username is required.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters long.';
    }

    if (!isLogin && password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    
    if (!validateForm()) return;

    setIsLoading(true);

    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      const payload = isLogin
        ? { email, password }
        : { username, email, password };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Authenication failed. Please check inputs.');
      }

      // Success
      onAuthSuccess(data.token, data.user);
    } catch (err: any) {
      setErrorMsg(err.message || 'Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto" id="auth-panel">
      
      {/* Visual Launcher Brand badge */}
      <div className="text-center mb-8">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-100 mb-4 animate-pulse">
          <KeyRound className="h-6 w-6" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-gray-950">
          {isLogin ? 'Welcome back to InternTask' : 'Create your secure account'}
        </h2>
        <p className="mt-1.5 text-sm text-gray-500">
          {isLogin ? 'Manage stages of your tasks securely' : 'Sign up to create folders and boards'}
        </p>
      </div>

      <div className="bg-white border border-gray-200 shadow-xl rounded-2xl p-6 sm:p-8">
        {/* Global form error message */}
        {errorMsg && (
          <div id="auth-error-alert" className="mb-5 p-3 text-xs bg-red-50 border border-red-100 text-red-600 rounded-xl font-medium flex items-start gap-2 animate-shake">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-red-500" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Username Field (Register Only) */}
          {!isLogin && (
            <div>
              <label htmlFor="auth-username" className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                Username
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <User className="h-4.5 w-4.5 text-gray-400" />
                </div>
                <input
                  id="auth-username"
                  type="text"
                  required={!isLogin}
                  className={`block w-full rounded-xl border bg-gray-50/50 py-2.5 pl-10 pr-4 text-sm text-gray-950 placeholder-gray-400 focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all outline-none ${
                    validationErrors.username ? 'border-red-300 bg-red-55' : 'border-gray-200'
                  }`}
                  placeholder="Skb.21hf"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
              {validationErrors.username && (
                <p className="mt-1.5 text-[11px] font-semibold text-red-600">{validationErrors.username}</p>
              )}
            </div>
          )}

          {/* Email Field */}
          <div>
            <label htmlFor="auth-email" className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Mail className="h-4.5 w-4.5 text-gray-400" />
              </div>
              <input
                id="auth-email"
                type="email"
                required
                className={`block w-full rounded-xl border bg-gray-50/50 py-2.5 pl-10 pr-4 text-sm text-gray-950 placeholder-gray-400 focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all outline-none ${
                  validationErrors.email ? 'border-red-300 bg-red-55' : 'border-gray-200'
                }`}
                placeholder="intern@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            {validationErrors.email && (
              <p className="mt-1.5 text-[11px] font-semibold text-red-600">{validationErrors.email}</p>
            )}
          </div>

          {/* Password Field */}
          <div>
            <label htmlFor="auth-password" className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">
              Password
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Lock className="h-4.5 w-4.5 text-gray-400" />
              </div>
              <input
                id="auth-password"
                type="password"
                required
                className={`block w-full rounded-xl border bg-gray-50/50 py-2.5 pl-10 pr-4 text-sm text-gray-950 placeholder-gray-400 focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all outline-none ${
                  validationErrors.password ? 'border-red-300 bg-red-55' : 'border-gray-200'
                }`}
                placeholder="••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {validationErrors.password && (
              <p className="mt-1.5 text-[11px] font-semibold text-red-600">{validationErrors.password}</p>
            )}
          </div>

          {/* Confirm Password (Register Only) */}
          {!isLogin && (
            <div>
              <label htmlFor="auth-confirm-password" className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Lock className="h-4.5 w-4.5 text-gray-400" />
                </div>
                <input
                  id="auth-confirm-password"
                  type="password"
                  required={!isLogin}
                  className={`block w-full rounded-xl border bg-gray-50/50 py-2.5 pl-10 pr-4 text-sm text-gray-950 placeholder-gray-400 focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all outline-none ${
                    validationErrors.confirmPassword ? 'border-red-300 bg-red-55' : 'border-gray-200'
                  }`}
                  placeholder="••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
              {validationErrors.confirmPassword && (
                <p className="mt-1.5 text-[11px] font-semibold text-red-600">{validationErrors.confirmPassword}</p>
              )}
            </div>
          )}

          {/* Submit Button */}
          <button
            id="btn-auth-submit"
            type="submit"
            disabled={isLoading}
            className="w-full inline-flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold text-sm py-2.5 px-4 rounded-xl transition-all shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 mt-2"
          >
            {isLoading ? (
              <span className="flex items-center gap-1.5">
                <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                <span>Authenticating...</span>
              </span>
            ) : (
              <span>{isLogin ? 'Sign In' : 'Create Intern Account'}</span>
            )}
          </button>
        </form>

        {/* Auth mode toggle link */}
        <div className="mt-6 border-t border-gray-100 pt-5 text-center">
          <button
            id="btn-toggle-auth-mode"
            type="button"
            onClick={toggleAuthMode}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-500"
          >
            {isLogin
              ? "Don't have an account yet? Register here"
              : 'Already configured? Login with existing account'}
          </button>
        </div>

      </div>
    </div>
  );
}
