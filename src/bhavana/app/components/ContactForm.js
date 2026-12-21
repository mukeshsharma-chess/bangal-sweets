'use client';

import { useState } from 'react';
import { Check, X } from 'lucide-react';
import fetchApi from '../../../../services/fetchApi';

const api = new fetchApi();

export default function ContactForm() {
  const [status, setStatus] = useState('');
  const [statusType, setStatusType] = useState('');
  const [sending, setSending] = useState(false);
  const [confirmationOpen, setConfirmationOpen] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (sending) return;
    const form = new FormData(event.currentTarget);
    const formElement = event.currentTarget;
    setSending(true);
    setStatus('');
    setStatusType('');
    try {
      const response = await api.SendContactMessage({
        firstName: form.get('firstName'),
        lastName: form.get('lastName'),
        mobile: form.get('mobile'),
        email: form.get('email'),
        message: form.get('message'),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Could not send your message.');
      setStatus('');
      setStatusType('');
      setConfirmationOpen(true);
      formElement.reset();
    } catch (error) {
      setStatus(error.message || 'We could not send your message right now. Please try again.');
      setStatusType('error');
    } finally {
      setSending(false);
    }
  }

  return <>
  <form className="contact-form" onSubmit={handleSubmit}>
    <div className="contact-form-fields">
      <label>First name<input name="firstName" autoComplete="given-name" required /></label>
      <label>Last name<input name="lastName" autoComplete="family-name" required /></label>
      <label>Mobile number<input name="mobile" type="tel" autoComplete="tel" required /></label>
      <label>Email<input name="email" type="email" autoComplete="email" /></label>
      <label className="contact-message-field">Your message<textarea name="message" rows="6" required /></label>
    </div>
    <button className="contact-submit" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Send message'} <span>{sending ? '…' : '↗'}</span></button>
    <p className={`contact-form-status${statusType === 'error' ? ' is-error' : ''}`} aria-live="polite">{status}</p>
  </form>
  {confirmationOpen && <div className="contact-confirm-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setConfirmationOpen(false); }}>
    <section className="contact-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="contact-confirm-title">
      <button type="button" className="contact-confirm-close" onClick={() => setConfirmationOpen(false)} aria-label="Close confirmation"><X size={19} /></button>
      <span className="contact-confirm-icon"><Check size={25} strokeWidth={2.5} /></span>
      <p className="contact-confirm-brand">BHAVANA · SWEETS &amp; NAMAKEEN</p>
      <h2 id="contact-confirm-title">Your message is delivered</h2>
      <p>Thank you for connecting with us. We’ve received your enquiry and will reach out to you soon.</p>
      <button type="button" className="contact-confirm-action" onClick={() => setConfirmationOpen(false)}>Continue</button>
    </section>
  </div>}
  </>;
}
