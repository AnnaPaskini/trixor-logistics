import { Send } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type {} from 'altcha/types/react';
import type { AltchaWidgetElement } from 'altcha';
import type { FormKind } from '../src/formRouting';

interface EnquiryFormProps {
  kind: FormKind;
  fields: Record<string, string> & { email: string; subject: string };
  onSuccess: () => void;
  className: string;
  children: ReactNode;
}

export default function EnquiryForm({ kind, fields, onSuccess, className, children }: EnquiryFormProps) {
  const { t, i18n } = useTranslation();
  const widget = useRef<AltchaWidgetElement>(null);
  const endpoint = '/api/captcha?kind=' + kind;
  const [widgetState, setWidgetState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [captchaError, setCaptchaError] = useState(false);

  useEffect(() => {
    if (widgetState !== 'loading') return;
    import('../src/loadCaptcha')
      .then(() => setWidgetState('ready'))
      .catch(() => setWidgetState('failed'));
  }, [widgetState]);

  const sending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trap = event.currentTarget.elements.namedItem('botcheck') as HTMLInputElement;
    if (sending.current || trap.checked) return;
    const payload = new FormData(event.currentTarget).get('altcha');
    if (!payload || widget.current?.getState() !== 'verified') {
      setCaptchaError(true);
      return;
    }
    sending.current = true;
    setCaptchaError(false);
    setBusy(true);
    setSubmitError(false);
    const email = fields.email.trim();
    let verified = false;
    try {
      const check = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payload }),
        signal: AbortSignal.timeout(15000),
      });
      const result = check.ok && await check.json();
      if (result.verified !== true || !result.formKey) {
        setCaptchaError(true);
        return;
      }
      verified = true;
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          ...fields,
          email: email || undefined,
          replyto: email || undefined,
          access_key: result.formKey,
        }),
      });
      if (response.ok && (await response.json()).success === true) {
        onSuccess();
      } else {
        setSubmitError(true);
      }
    } catch {
      if (verified) setSubmitError(true);
      else setCaptchaError(true);
    } finally {
      widget.current?.reset();
      sending.current = false;
      setBusy(false);
    }
  }

  return (
    <form className={className} onSubmit={submit} aria-busy={busy}>
      {children}
      <input type="checkbox" name="botcheck" hidden tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="mb-4 min-h-16" onChange={() => setCaptchaError(false)}>
        {widgetState === 'ready' && (
          <altcha-widget
            ref={widget}
            challenge={endpoint}
            language={i18n.resolvedLanguage}
            theme="light"
            configuration={JSON.stringify({
              validationMessage: t('contact.captchaRequired'),
              humanInteractionSignature: false,
              timeout: 20000,
            })}
            style={{ '--altcha-max-width': '100%', '--altcha-border-radius': '0.5rem' }}
          />
        )}
        {widgetState === 'loading' && <p role="status" className="text-sm text-neutral-600">{t('contact.captchaLoading')}</p>}
        {widgetState === 'failed' && (
          <button type="button" className="text-sm underline" onClick={() => setWidgetState('loading')}>
            {t('contact.captchaReload')}
          </button>
        )}
        {captchaError && <p role="alert" className="text-primary text-sm mt-2">{t('contact.captchaError')}</p>}
      </div>
      <button
        type="submit"
        disabled={busy || widgetState !== 'ready'}
        className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-bold uppercase tracking-wider rounded-lg py-4 disabled:bg-neutral-600 disabled:cursor-not-allowed"
      >
        {busy ? t('contact.form.sending') : t(kind === 'freight' ? 'contact.form.submit' : 'vacancies.form.submit')}
        <Send size={18} />
      </button>
      {submitError && <p role="alert" className="text-primary text-sm mt-3">{t('contact.error')}</p>}
    </form>
  );
}
