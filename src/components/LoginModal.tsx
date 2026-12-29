import React, { useState } from 'react';
import {
  Building2,
  ClipboardCheck,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
  X,
} from 'lucide-react';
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
      data-testid="login-modal"
    >
      <div className="w-full max-w-md rounded-xl border border-[#243244] bg-[#111822] shadow-2xl">
        <div className="flex items-start justify-between border-b border-[#1F2937] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-md border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
              <ShieldCheck className="h-4 w-4" strokeWidth={1.5} />
            </span>
            <div>
              <h2
                id="login-modal-title"
                className="text-sm font-semibold text-slate-100"
              >
                Lean Education Portal Sign-In
              </h2>
              <p className="text-xs text-slate-400">
                Australian Onshore VET Environment (ap-southeast-2)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign-in modal"
            className="rounded p-1 text-slate-400 transition-colors hover:bg-[#182230] hover:text-slate-100"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 px-5 pt-4 pb-4">
          <div>
            <label
              htmlFor="portal-email"
              className="mb-1 block text-xs font-medium text-slate-300"
            >
              Work or Student Email
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
                strokeWidth={1.5}
              />
              <input
                id="portal-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@organisation.com.au"
                className="w-full rounded-md border border-[#243244] bg-[#0B1117] py-2 pr-3 pl-9 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="portal-password"
              className="mb-1 block text-xs font-medium text-slate-300"
            >
              Password
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
                strokeWidth={1.5}
              />
              <input
                id="portal-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter any password for preview"
                className="w-full rounded-md border border-[#243244] bg-[#0B1117] py-2 pr-3 pl-9 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-500"
          >
            Sign In
          </button>
        </form>

        <div className="border-t border-[#1F2937] bg-[#0D141D] px-5 py-4 rounded-b-xl">
          <p className="mb-2.5 text-[11px] font-medium tracking-wide text-slate-400 uppercase">
            Instant Demo Role Access
          </p>
          <div className="space-y-2">
            <button
              type="button"
              data-testid="demo-login-student"
              onClick={() => handleRoleAccess('student')}
              className="flex w-full items-center justify-between rounded-md border border-[#243244] bg-[#161F2C] px-3 py-2.5 text-left transition-colors hover:border-emerald-500/50 hover:bg-[#182230]"
            >
              <div className="flex items-center gap-2.5">
                <GraduationCap
                  className="h-4 w-4 text-emerald-400"
                  strokeWidth={1.5}
                />
                <div>
                  <div className="text-xs font-medium text-slate-100">
                    Enter as Student (Lachlan Reid)
                  </div>
                  <div className="text-[11px] text-slate-400">
                    ICT50220 • ICTCYS407 Gated SIEM Lab
                  </div>
                </div>
              </div>
              <span className="font-mono text-[11px] text-emerald-400">
                Student
              </span>
            </button>

            <button
              type="button"
              data-testid="demo-login-trainer"
              onClick={() => handleRoleAccess('trainer')}
              className="flex w-full items-center justify-between rounded-md border border-[#243244] bg-[#161F2C] px-3 py-2.5 text-left transition-colors hover:border-cyan-500/50 hover:bg-[#182230]"
            >
              <div className="flex items-center gap-2.5">
                <ClipboardCheck
                  className="h-4 w-4 text-cyan-400"
                  strokeWidth={1.5}
                />
                <div>
                  <div className="text-xs font-medium text-slate-100">
                    Enter as Trainer / Assessor (David Kowalski, TAE40122)
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Split-screen Marking & Human Sign-Off
                  </div>
                </div>
              </div>
              <span className="font-mono text-[11px] text-cyan-400">
                Assessor
              </span>
            </button>

            <button
              type="button"
              data-testid="demo-login-rto"
              onClick={() => handleRoleAccess('rto-admin')}
              className="flex w-full items-center justify-between rounded-md border border-[#243244] bg-[#161F2C] px-3 py-2.5 text-left transition-colors hover:border-amber-500/50 hover:bg-[#182230]"
            >
              <div className="flex items-center gap-2.5">
                <Building2
                  className="h-4 w-4 text-amber-400"
                  strokeWidth={1.5}
                />
                <div>
                  <div className="text-xs font-medium text-slate-100">
                    Enter as Partner RTO Compliance (Priya Nair)
                  </div>
                  <div className="text-[11px] text-slate-400">
                    USI Audit, 30-Day Cert SLA & STARS Sync
                  </div>
                </div>
              </div>
              <span className="font-mono text-[11px] text-amber-400">
                RTO Hub
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
