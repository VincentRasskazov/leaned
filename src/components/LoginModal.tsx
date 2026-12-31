import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { useEscapeKey } from '../utils/useEscapeKey';

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ open, onClose }) => {
  const { loginAsDemoRole, loginWithForm } = useAppState();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEscapeKey(open, onClose);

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
      data-testid="login-modal"
    >
      <div className="w-full max-w-md rounded-lg border border-[#263348] bg-[#1A2332] shadow-2xl">
        <div className="flex items-start justify-between border-b border-[#263348] px-6 py-4">
          <div>
            <h2
              id="login-modal-title"
              className="text-base font-semibold text-[#F1F5F9]"
            >
              Sign in to Lean Education
            </h2>
            <p className="mt-0.5 text-xs text-[#A4B1CD]">
              Enter portal credentials or jump into a role workspace below.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign-in modal"
            className="rounded p-1 text-[#6E7F9B] transition-colors hover:bg-[#1E2A3B] hover:text-white"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          <div>
            <label
              htmlFor="portal-email"
              className="mb-1.5 block text-xs font-medium text-[#CAD2E2]"
            >
              Email address
            </label>
            <input
              id="portal-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@organisation.com.au"
              className="w-full rounded-md border border-[#263348] bg-[#111927] px-3 py-2 text-sm text-[#F1F5F9] placeholder-[#6E7F9B] focus:border-[#9FEF00] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="portal-password"
              className="mb-1.5 block text-xs font-medium text-[#CAD2E2]"
            >
              Password
            </label>
            <input
              id="portal-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full rounded-md border border-[#263348] bg-[#111927] px-3 py-2 text-sm text-[#F1F5F9] placeholder-[#6E7F9B] focus:border-[#9FEF00] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-md bg-[#9FEF00] px-4 py-2 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-[#B2F52C]"
          >
            Sign in
          </button>
        </form>

        <div className="rounded-b-lg border-t border-[#263348] bg-[#141D2B] px-6 py-4">
          <p className="mb-2.5 text-xs font-medium text-[#A4B1CD]">
            Instant role preview
          </p>
          <div className="divide-y divide-[#263348] rounded-md border border-[#263348] bg-[#1A2332]">
            <button
              type="button"
              data-testid="demo-login-student"
              onClick={() => handleRoleAccess('student')}
              className="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition-colors hover:bg-[#1E2A3B]"
            >
              <div>
                <div className="text-sm font-medium text-[#F1F5F9]">
                  Lachlan Reid
                </div>
                <div className="text-xs text-[#A4B1CD]">
                  Student · ICT50220 Academy &amp; SIEM Lab
                </div>
              </div>
              <span className="font-mono text-xs font-semibold text-[#9FEF00]">
                Enter →
              </span>
            </button>

            <button
              type="button"
              data-testid="demo-login-trainer"
              onClick={() => handleRoleAccess('trainer')}
              className="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition-colors hover:bg-[#1E2A3B]"
            >
              <div>
                <div className="text-sm font-medium text-[#F1F5F9]">
                  David Kowalski
                </div>
                <div className="text-xs text-[#A4B1CD]">
                  Trainer / Assessor · TAE40122
                </div>
              </div>
              <span className="font-mono text-xs font-semibold text-[#9FEF00]">
                Enter →
              </span>
            </button>

            <button
              type="button"
              data-testid="demo-login-rto"
              onClick={() => handleRoleAccess('rto-admin')}
              className="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition-colors hover:bg-[#1E2A3B]"
            >
              <div>
                <div className="text-sm font-medium text-[#F1F5F9]">
                  Priya Nair
                </div>
                <div className="text-xs text-[#A4B1CD]">
                  Partner RTO Compliance &amp; Audit Hub
                </div>
              </div>
              <span className="font-mono text-xs font-semibold text-[#9FEF00]">
                Enter →
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
