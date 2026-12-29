import HCaptcha from '@hcaptcha/react-hcaptcha';
import { Send } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { formKeys } from '../src/formRouting';

// Public site key supplied by Web3Forms for its hCaptcha integration.
const sitekey = '50b2fe65-b00b-4b9e-ad62-3ba471098be2';

interface EnquiryFormProps {
  kind: keyof typeof formKeys;
  fields: Record<string, string> & { email: string; subject: string };
  onSuccess: () => void;
  className: string;
  children: ReactNode;
}

export default function EnquiryForm({ kind, fields, onSuccess, className, children }: EnquiryFormProps) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage || 'en';
  const slot = useRef<HTMLDivElement>(null);
  const captcha = useRef<HCaptcha>(null);
  const sending = useRef(false);
  const [visible, setVisible] = useState(false);
  const [size, setSize] = useState<'normal' | 'compact'>('normal');
  const [token, setToken] = useState('');
  const [status, setStatus] = useState<'loading' | 'ready' | 'expired' | 'failed'>('loading');
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState(false);

  useEffect(() => {
    const element = slot.current!;
    const measure = () => setSize(element.clientWidth < 306 ? 'compact' : 'normal');
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(element);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: '500px' });
    observer.observe(element);
    return () => { resize.disconnect(); observer.disconnect(); };
  }, []);

  useEffect(() => {
    setToken('');
  }, [language, size]);

  useEffect(() => {
    if (!visible || status !== 'loading') return;
    const timeout = window.setTimeout(() => setStatus('failed'), 20000);
    return () => window.clearTimeout(timeout);
  }, [visible, status, language, size]);

  const expire = () => { setToken(''); setStatus('expired'); };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trap = event.currentTarget.elements.namedItem('botcheck') as HTMLInputElement;
    if (sending.current || trap.checked || !token || status !== 'ready') return;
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
          'h-captcha-response': token,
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
      // A token must never be reused, even if the request timed out.
      setToken('');
      captcha.current?.resetCaptcha();
      sending.current = false;
      setBusy(false);
    }
  }

  return (
    <form className={className} onSubmit={submit} aria-busy={busy}>
      {children}
      <input type="checkbox" name="botcheck" hidden tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div ref={slot} className={`w-full flex flex-col justify-center items-center mb-5 gap-2 text-center ${size === 'compact' ? 'min-h-[144px]' : 'min-h-[82px]'}`}>
        {visible && status !== 'failed' && (
          <HCaptcha
            key={language + size}
            ref={captcha}
            sitekey={sitekey}
            size={size}
            reCaptchaCompat={false}
            languageOverride={language}
            onReady={() => setStatus('ready')}
            onVerify={value => { setStatus('ready'); setToken(value); setSubmitError(false); }}
            onExpire={expire}
            onChalExpired={expire}
            onError={() => { setToken(''); setStatus('failed'); }}
          />
        )}
        {status !== 'ready' && (
          <p role="status" className="text-sm text-neutral-700">{t('captcha.' + status)}</p>
        )}
        {status === 'failed' && (
          <button type="button" className="underline font-bold text-primary" onClick={() => setStatus('loading')}>
            {t('captcha.retry')}
          </button>
        )}
      </div>
      <button
        type="submit"
        disabled={busy || !token || status !== 'ready'}
        className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-bold uppercase tracking-wider rounded-lg py-4 disabled:bg-neutral-600 disabled:cursor-not-allowed"
      >
        {busy ? t('contact.form.sending') : t(kind === 'freight' ? 'contact.form.submit' : 'vacancies.form.submit')}
        <Send size={18} />
      </button>
      {submitError && <p role="alert" className="text-primary text-sm mt-3">{t('contact.error')}</p>}
    </form>
  );
}
