import { useState } from 'react';
import { Button } from '../../components/buttons/Button';

/** Rendered only when profile.formEndpoint is set. Success is shown only after a 2xx response. */
export function ContactForm({ endpoint }: { endpoint: string }) {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const submit = async (e: any) => {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement;
    setState('sending');
    try {
      const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      if (!res.ok) throw new Error(String(res.status));
      form.reset(); setState('sent');
    } catch { setState('error'); }
  };
  return (
    <form className="form" onSubmit={submit}>
      <label>Name<input name="name" required autoComplete="name" /></label>
      <label>Email<input name="email" type="email" required autoComplete="email" /></label>
      <label>Message<textarea name="message" rows={5} required /></label>
      <Button type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send message'}</Button>
      <p role="status">{state === 'sent' ? 'Message sent. Thank you.' : state === 'error' ? 'The message was not sent. Please try again or use LinkedIn.' : ''}</p>
    </form>
  );
}
