import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ open, onClose }) => {
  const { loginAsDemoRole, loginWithForm } = useAppState();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginWithForm(email);
    onClose();
  };

  const handleRoleAccess = (role: 'student' | 'trainer' | 'rto-admin') => {
    loginAsDemoRole(role);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
      data-testid="login-modal"
    >
      <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white shadow-lg">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2
              id="login-modal-title"
              className="text-base font-semibold text-slate-900"
            >
              Sign in to Lean Education
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Use your portal credentials or select a preview account below.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign-in modal"
            className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          <div>
            <label
              htmlFor="portal-email"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Email address
            </label>
            <input
              id="portal-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@organisation.com.au"
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="portal-password"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Password
            </label>
            <input
              id="portal-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800"
          >
            Continue
          </button>
        </form>

        <div className="border-t border-slate-200 bg-slate-50 px-6 py-4 rounded-b-lg">
          <p className="mb-2.5 text-xs font-medium text-slate-600">
            Quick preview access
          </p>
          <div className="divide-y divide-slate-200 rounded-md border border-slate-200 bg-white">
            <button
              type="button"
              data-testid="demo-login-student"
              onClick={() => handleRoleAccess('student')}
              className="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition-colors hover:bg-slate-50"
            >
              <div>
                <div className="text-sm font-medium text-slate-900">
                  Lachlan Reid
                </div>
                <div className="text-xs text-slate-500">
                  Student · ICT50220
                </div>
              </div>
              <span className="text-xs font-medium text-[#1D4ED8]">Open</span>
            </button>

            <button
              type="button"
              data-testid="demo-login-trainer"
              onClick={() => handleRoleAccess('trainer')}
              className="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition-colors hover:bg-slate-50"
            >
              <div>
                <div className="text-sm font-medium text-slate-900">
                  David Kowalski
                </div>
                <div className="text-xs text-slate-500">
                  Trainer / Assessor · TAE40122
                </div>
              </div>
              <span className="text-xs font-medium text-[#1D4ED8]">Open</span>
            </button>

            <button
              type="button"
              data-testid="demo-login-rto"
              onClick={() => handleRoleAccess('rto-admin')}
              className="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition-colors hover:bg-slate-50"
            >
              <div>
                <div className="text-sm font-medium text-slate-900">
                  Priya Nair
                </div>
                <div className="text-xs text-slate-500">
                  Partner RTO Compliance
                </div>
              </div>
              <span className="text-xs font-medium text-[#1D4ED8]">Open</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
