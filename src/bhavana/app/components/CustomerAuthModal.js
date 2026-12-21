'use client';

import { useState } from 'react';
import fetchApi from '../../../../services/fetchApi';

const api = new fetchApi();

export default function CustomerAuthModal({ onClose, onAuthenticated }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [needsName, setNeedsName] = useState(false);
  const [registrationToken, setRegistrationToken] = useState('');
  const [testOtp, setTestOtp] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function sendCode(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await api.SendBhavanaOtp({ phone });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Could not send OTP.');
      setPhone(result.phone || phone);
      setTestOtp(result.testMode ? result.testOtp : '');
      setSent(true);
    } catch (requestError) {
      setError(requestError.message || 'Could not send OTP.');
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await api.VerifyBhavanaOtp({ phone, code });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Could not verify OTP.');
      if (result.registrationRequired) {
        setRegistrationToken(result.registrationToken);
        setNeedsName(true);
      } else onAuthenticated({ token: result.token, user: result.user });
    } catch (requestError) {
      setError(requestError.message || 'Could not verify OTP.');
    } finally {
      setBusy(false);
    }
  }

  async function register(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await api.VerifyBhavanaOtp({ registrationToken, name });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Could not create your account.');
      onAuthenticated({ token: result.token, user: result.user });
    } catch (requestError) {
      setError(requestError.message || 'Could not create your account.');
    } finally {
      setBusy(false);
    }
  }

  return <div className="customer-auth-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="customer-auth-modal" role="dialog" aria-modal="true" aria-labelledby="customer-auth-title">
      <button className="customer-auth-close" type="button" onClick={onClose} aria-label="Close sign in">×</button>
      <p className="product-kicker">BEFORE YOU CHECK OUT</p>
      <h2 id="customer-auth-title">{needsName ? 'Create your account' : sent ? 'Verify your mobile' : 'Login or register'}</h2>
      <p className="customer-auth-intro">{needsName ? 'Your mobile is verified. Add your name to finish creating your account.' : sent ? `Enter the OTP we sent to ${phone}.` : 'Enter your mobile number to continue. We’ll send you a one-time code.'}</p>
      {needsName ? <form onSubmit={register}>
        <label>Your name<input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required minLength={2} maxLength={80} /></label>
        <button className="cart-checkout-button" type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Save name and continue'} <span>↗</span></button>
        <button className="customer-auth-edit" type="button" onClick={() => { setSent(false); setNeedsName(false); setRegistrationToken(''); setCode(''); setError(''); }}>Change mobile number</button>
      </form> : !sent ? <form onSubmit={sendCode}>
        <label>Mobile number<input type="tel" autoComplete="tel" inputMode="tel" placeholder="+91 98765 43210" value={phone} onChange={(event) => setPhone(event.target.value)} required /></label>
        <button className="cart-checkout-button" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send OTP'} <span>↗</span></button>
      </form> : <form onSubmit={verifyCode}>
        {testOtp && <p className="customer-auth-test-code">Development OTP <strong>{testOtp}</strong></p>}
        <label>One-time password<input autoComplete="one-time-code" inputMode="numeric" value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 8))} required minLength={4} maxLength={8} /></label>
        <button className="cart-checkout-button" type="submit" disabled={busy}>{busy ? 'Verifying…' : 'Verify and continue'} <span>↗</span></button>
        <button className="customer-auth-edit" type="button" onClick={() => { setSent(false); setCode(''); setError(''); }}>Change mobile number</button>
      </form>}
      {error && <p className="customer-auth-error" role="alert">{error}</p>}
      <p className="customer-auth-privacy">We use your mobile number to secure your account and order.</p>
    </section>
  </div>;
}
