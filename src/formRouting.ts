/// <reference types="vite/client" />
import { COMPANY } from '../constants';

export type FormKind = 'freight' | 'careers';

// The public mailto address is independent of the Web3Forms recipients in api/captcha.ts.
export const careersEmail = import.meta.env.VITE_CAREERS_EMAIL?.trim() || COMPANY.email;
