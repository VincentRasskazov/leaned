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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
      data-testid="login-modal"
    >
      <div className="w-full max-w-md rounded-lg border border-[#2A3346] bg-[#161B24] shadow-2xl">
        <div className="flex items-start justify-between border-b border-[#252D3D] px-6 py-4">
          <div>
            <h2
              id="login-modal-title"
              className="text-base font-semibold text-[#E6EAF0]"
            >
              Sign in to Lean Education
            </h2>
            <p className="mt-0.5 text-xs text-[#9BA6B8]">
              Use portal credentials or open a preview account below.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign-in modal"
            className="rounded p-1 text-[#6E7B91] transition-colors hover:bg-[#1E2534] hover:text-[#E6EAF0]"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          <div>
            <label
              htmlFor="portal-email"
              className="mb-1.5 block text-xs font-medium text-[#C5CEDE]"
            >
              Email address
            </label>
            <input
              id="portal-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@organisation.com.au"
              className="w-full rounded-md border border-[#2C3649] bg-[#0F1218] px-3 py-2 text-sm text-[#E6EAF0] placeholder-[#5B677D] focus:border-[#5B9BD5] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="portal-password"
              className="mb-1.5 block text-xs font-medium text-[#C5CEDE]"
            >
              Password
            </label>
            <input
              id="portal-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full rounded-md border border-[#2C3649] bg-[#0F1218] px-3 py-2 text-sm text-[#E6EAF0] placeholder-[#5B677D] focus:border-[#5B9BD5] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-md bg-[#2D6AA3] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#3577B5]"
          >
            Continue
          </button>
        </form>

        <div className="rounded-b-lg border-t border-[#252D3D] bg-[#12161F] px-6 py-4">
          <p className="mb-2.5 text-xs font-medium text-[#9BA6B8]">
            Preview accounts
          </p>
          <div className="divide-y divide-[#252D3D] rounded-md border border-[#252D3D] bg-[#161B24]">
            <button
              type="button"
              data-testid="demo-login-student"
              onClick={() => handleRoleAccess('student')}
              className="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition-colors hover:bg-[#1C222E]"
            >
              <div>
                <div className="text-sm font-medium text-[#E6EAF0]">
                  Lachlan Reid
                </div>
                <div className="text-xs text-[#9BA6B8]">
                  Student · ICT50220
                </div>
              </div>
              <span className="text-xs font-medium text-[#6EA8DE]">Open</span>
            </button>

            <button
              type="button"
              data-testid="demo-login-trainer"
              onClick={() => handleRoleAccess('trainer')}
              className="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition-colors hover:bg-[#1C222E]"
            >
              <div>
                <div className="text-sm font-medium text-[#E6EAF0]">
                  David Kowalski
                </div>
                <div className="text-xs text-[#9BA6B8]">
                  Trainer / Assessor · TAE40122
                </div>
              </div>
              <span className="text-xs font-medium text-[#6EA8DE]">Open</span>
            </button>

            <button
              type="button"
              data-testid="demo-login-rto"
              onClick={() => handleRoleAccess('rto-admin')}
              className="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition-colors hover:bg-[#1C222E]"
            >
              <div>
                <div className="text-sm font-medium text-[#E6EAF0]">
                  Priya Nair
                </div>
                <div className="text-xs text-[#9BA6B8]">
                  Partner RTO Compliance
                </div>
              </div>
              <span className="text-xs font-medium text-[#6EA8DE]">Open</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
