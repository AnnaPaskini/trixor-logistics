/// <reference types="vite/client" />

// Web3Forms public form IDs select verified recipients. Never use a secret here.
// Override both destinations with VITE_WEB3FORMS_KEY, or route each one separately.
const defaultKey = import.meta.env.VITE_WEB3FORMS_KEY?.trim() || 'b9fb802c-3db0-45e6-ad0e-c2a5d4239533';

export const formKeys = {
  freight: import.meta.env.VITE_WEB3FORMS_FREIGHT_KEY?.trim() || defaultKey,
  careers: import.meta.env.VITE_WEB3FORMS_CAREERS_KEY?.trim() || defaultKey,
};

// This public mailto address is independent of the Web3Forms recipients.
export const careersEmail = import.meta.env.VITE_CAREERS_EMAIL?.trim() || 'anna.paskini@outlook.com';
