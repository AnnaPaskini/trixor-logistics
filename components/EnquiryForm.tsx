import { Send } from 'lucide-react';
import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { formKeys } from '../src/formRouting';

interface EnquiryFormProps {
  kind: keyof typeof formKeys;
  fields: Record<string, string> & { email: string; subject: string };
  onSuccess: () => void;
  className: string;
  children: ReactNode;
}

export default function EnquiryForm({ kind, fields, onSuccess, className, children }: EnquiryFormProps) {
  const { t } = useTranslation();
  const sending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trap = event.currentTarget.elements.namedItem('botcheck') as HTMLInputElement;
    if (sending.current || trap.checked) return;
    sending.current = true;
    setBusy(true);
    setSubmitError(false);
    const email = fields.email.trim();
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          ...fields,
          email: email || undefined,
          replyto: email || undefined,
          access_key: formKeys[kind],
        }),
      });
      if (response.ok && (await response.json()).success === true) {
        onSuccess();
      } else {
        setSubmitError(true);
      }
    } catch {
      setSubmitError(true);
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  return (
    <form className={className} onSubmit={submit} aria-busy={busy}>
      {children}
      <input type="checkbox" name="botcheck" hidden tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button
        type="submit"
        disabled={busy}
        className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-bold uppercase tracking-wider rounded-lg py-4 disabled:bg-neutral-600 disabled:cursor-not-allowed"
      >
        {busy ? t('contact.form.sending') : t(kind === 'freight' ? 'contact.form.submit' : 'vacancies.form.submit')}
        <Send size={18} />
      </button>
      {submitError && <p role="alert" className="text-primary text-sm mt-3">{t('contact.error')}</p>}
    </form>
  );
}
