/// <reference types="vite/client" />
import { COMPANY } from '../constants';

// Web3Forms public form IDs select verified recipients. Never use a secret here.
// Override both destinations with VITE_WEB3FORMS_KEY, or route each one separately.
const defaultKey = import.meta.env.VITE_WEB3FORMS_KEY?.trim() || 'fc0378bb-7356-4c57-9850-c8fc5e237b57';

export const formKeys = {
  freight: import.meta.env.VITE_WEB3FORMS_FREIGHT_KEY?.trim() || defaultKey,
  careers: import.meta.env.VITE_WEB3FORMS_CAREERS_KEY?.trim() || defaultKey,
};

// This public mailto address is independent of the Web3Forms recipients.
export const careersEmail = import.meta.env.VITE_CAREERS_EMAIL?.trim() || COMPANY.email;
