'use client'

import React, { useState } from 'react';
import { AlertCircle, KeyRound, Loader2, ShieldCheck } from 'lucide-react';
import { AppLink } from '../../lib/app-nav';

export function AdminAuthGate({
  setupRequired,
  managedByEnv,
  onAuthenticated,
}: {
  setupRequired: boolean;
  managedByEnv: boolean;
  onAuthenticated: (token: string) => void;
}) {
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (setupRequired) {
      if (passcode.length < 8) {
        setError('Please choose an owner passcode of at least 8 characters.');
        return;
      }
      if (passcode !== confirmPasscode) {
        setError('Passcodes do not match.');
        return;
      }
    } else if (!passcode) {
      setError('Please enter your owner passcode.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = setupRequired ? '/api/auth/setup' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setError(data.error || 'Authentication failed.');
        return;
      }
      onAuthenticated(data.token);
    } catch {
      setError('Network error while connecting to authentication service.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F5F2] flex flex-col justify-center px-4 py-12">
      <div className="max-w-md w-full mx-auto bg-white rounded-[16px] border border-[var(--dp-border)] p-8 shadow-[var(--dp-shadow-sm)]">
        <div className="flex items-center gap-2.5 text-[var(--dp-berry-dark)] mb-4">
          {setupRequired ? (
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          ) : (
            <KeyRound className="w-5 h-5" aria-hidden="true" />
          )}
          <span className="text-[12px] font-semibold uppercase tracking-[0.12em]">
            DEV PALACE · OWNER CMS
          </span>
        </div>

        <h1 className="font-display text-[32px] font-semibold leading-tight text-[var(--dp-text)]">
          {setupRequired ? 'Claim Owner CMS Access' : 'Owner Sign In'}
        </h1>
        <p className="mt-2 text-[14px] leading-[1.6] text-[var(--dp-text-secondary)]">
          {setupRequired
            ? 'No owner passcode has been set yet. Create your private CMS passcode to secure enquiries, media uploads, and page editing.'
            : 'Sign in to manage venue content, photographs, journal articles, and event enquiries.'}
        </p>

        {managedByEnv ? (
          <p className="mt-3 text-[12px] text-[var(--dp-text-muted)] bg-[#F7F5F2] px-3 py-2 rounded-[8px]">
            Passcode is managed via server environment configuration.
          </p>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-[9px] border border-[var(--dp-error)]/30 bg-[var(--dp-error-soft)] px-3.5 py-2.5 text-[13px] text-[var(--dp-error)]"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-passcode" className="block text-[13px] font-semibold mb-1.5">
              {setupRequired ? 'Create Owner Passcode (min 8 chars)' : 'Owner Passcode'}
            </label>
            <input
              id="admin-passcode"
              type="password"
              autoComplete={setupRequired ? 'new-password' : 'current-password'}
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              className="w-full min-h-[46px] px-3.5 rounded-[9px] border border-[var(--dp-border-strong)] bg-white text-[15px] focus:border-[var(--dp-berry)] focus:outline-none"
            />
          </div>

          {setupRequired ? (
            <div>
              <label
                htmlFor="admin-passcode-confirm"
                className="block text-[13px] font-semibold mb-1.5"
              >
                Confirm Passcode
              </label>
              <input
                id="admin-passcode-confirm"
                type="password"
                autoComplete="new-password"
                value={confirmPasscode}
                onChange={(e) => setConfirmPasscode(e.target.value)}
                className="w-full min-h-[46px] px-3.5 rounded-[9px] border border-[var(--dp-border-strong)] bg-white text-[15px] focus:border-[var(--dp-berry)] focus:outline-none"
              />
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-[9px] text-[15px] font-semibold bg-[var(--dp-berry-dark)] text-white hover:bg-[var(--dp-berry-deep)] disabled:opacity-60 cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Verifying...</span>
              </>
            ) : (
              <span>{setupRequired ? 'Set Passcode & Open CMS' : 'Sign In'}</span>
            )}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-[var(--dp-border)] text-center">
          <AppLink to="/" className="text-[13px] text-[var(--dp-text-muted)] hover:text-[var(--dp-text)]">
            ← Return to Public Website
          </AppLink>
        </div>
      </div>
    </div>
  );
}