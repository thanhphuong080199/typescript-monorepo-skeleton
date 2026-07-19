'use client';

import { useState, type FormEvent } from 'react';
import type { ApplicationDto, CreateApplicationInput } from '@org/contracts';

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';

type SubmitState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'success'; application: ApplicationDto }
  | { status: 'error'; message: string };

export function ApplyForm({
  jobListingId,
  jobTitle,
}: {
  jobListingId: string;
  jobTitle: string;
}) {
  const [state, setState] = useState<SubmitState>({ status: 'idle' });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState({ status: 'submitting' });

    const form = new FormData(event.currentTarget);
    const coverLetter = String(form.get('coverLetter') ?? '').trim();
    const resumeUrl = String(form.get('resumeUrl') ?? '').trim();
    const input: CreateApplicationInput = {
      jobListingId,
      jobTitle,
      candidateName: String(form.get('candidateName') ?? '').trim(),
      candidateEmail: String(form.get('candidateEmail') ?? '').trim(),
      ...(coverLetter ? { coverLetter } : {}),
      ...(resumeUrl ? { resumeUrl } : {}),
    };

    try {
      const res = await fetch(`${API_URL}/applications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        const message = Array.isArray(body?.message)
          ? body.message.join('; ')
          : (body?.message ?? `Request failed (${res.status})`);
        setState({ status: 'error', message });
        return;
      }
      setState({ status: 'success', application: await res.json() });
    } catch {
      setState({
        status: 'error',
        message: 'Could not reach the API. Is the gateway running?',
      });
    }
  }

  if (state.status === 'success') {
    return (
      <div className="notice notice--success">
        <h2>Application received 🎉</h2>
        <p>
          Thanks, {state.application.candidateName}! Your application for{' '}
          <strong>{state.application.jobTitle}</strong> was submitted (id:{' '}
          <code>{state.application.id}</code>). A confirmation email is on its
          way to {state.application.candidateEmail}.
        </p>
      </div>
    );
  }

  return (
    <form className="apply-form" onSubmit={handleSubmit}>
      <label>
        Full name *
        <input name="candidateName" required maxLength={120} />
      </label>
      <label>
        Email *
        <input name="candidateEmail" type="email" required />
      </label>
      <label>
        Resume URL
        <input
          name="resumeUrl"
          type="url"
          placeholder="https://example.com/my-resume.pdf"
        />
      </label>
      <label>
        Cover letter
        <textarea name="coverLetter" rows={6} maxLength={5000} />
      </label>

      {state.status === 'error' ? (
        <p className="notice notice--error">{state.message}</p>
      ) : null}

      <button
        type="submit"
        className="button"
        disabled={state.status === 'submitting'}
      >
        {state.status === 'submitting' ? 'Submitting…' : 'Submit application'}
      </button>
    </form>
  );
}
