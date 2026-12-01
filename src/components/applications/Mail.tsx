import {useRef, useState, type FormEvent} from 'react';
import {links} from '../../data/links';

const endpoint = 'https://formsubmit.co/ajax/thishassna@gmail.com';
const failure = 'Your message could not be confirmed. Your draft is still here.';
type Status = 'idle' | 'sending' | 'sent' | 'activation' | 'error';

export function Mail() {
  const [status, setStatus] = useState<Status>('idle');
  const pending = useRef(false);
  const sending = status === 'sending';

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    if (fields.get('_honey')) return;

    const names = ['name', 'email', 'subject', 'message'] as const;
    const [name, email, subject, message] = names.map(key => String(fields.get(key) ?? '').trim());
    const blank = names.find((_, index) => ![name, email, subject, message][index]);
    if (blank) {
      const field = form.elements.namedItem(blank) as HTMLInputElement | HTMLTextAreaElement;
      field.setCustomValidity('Please fill in this field.');
      field.reportValidity();
      return;
    }

    pending.current = true;
    setStatus('sending');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {Accept: 'application/json', 'Content-Type': 'application/json'},
        body: JSON.stringify({name, email, subject, message, _replyto: email, _subject: subject, _honey: '', _captcha: 'false'}),
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json().catch(() => null);
      const notice = typeof result?.message === 'string' ? result.message : '';
      if (/activat|confirm.*(?:form|email)|verification email/i.test(notice)) {
        setStatus('activation');
      } else if (response.ok && (result?.success === true || result?.success === 'true')) {
        form.reset();
        setStatus('sent');
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    } finally {
      pending.current = false;
    }
  }

  return <div className="content mail"><h2>Let’s create something meaningful together.</h2>
    <div className="actions">
      {links.linkedin && <a href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}
      {links.github && <a href={links.github} target="_blank" rel="noreferrer">GitHub</a>}
    </div>
    <form onSubmit={send} aria-busy={sending} onInput={event => {
      const field = event.target;
      if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) field.setCustomValidity('');
      if (status === 'sent') setStatus('idle');
    }}>
      <label>To:<input type="email" value={links.email} readOnly/></label>
      <label>Your Name<input name="name" autoComplete="name" required readOnly={sending}/></label>
      <label>Your Email<input name="email" type="email" autoComplete="email" required readOnly={sending}/></label>
      <label>Subject<input name="subject" required readOnly={sending}/></label>
      <label>Your Message<textarea name="message" rows={5} required readOnly={sending}/></label>
      <input type="text" name="_honey" autoComplete="off" tabIndex={-1} hidden/>
      <button type="submit" className="primary" disabled={sending}>{sending ? 'Sending…' : 'Send'}</button>
    </form>
    {sending && <div className="mail-notice" role="status">Sending your message…</div>}
    {status === 'sent' && <div className="mail-notice" role="status">Message sent successfully!</div>}
    {status === 'activation' && <div className="mail-notice" role="alert">Delivery is pending. The portfolio owner needs to confirm the activation email from FormSubmit.</div>}
    {status === 'error' && <div className="mail-notice" role="alert">{failure}</div>}
  </div>;
}
