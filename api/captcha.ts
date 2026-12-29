import { randomBytes } from 'node:crypto';
import { getCache } from '@vercel/functions';
import { createChallenge, randomInt, verifySolution, type Payload } from 'altcha-lib';
import { deriveKey } from 'altcha-lib/algorithms/pbkdf2';

const lifetime = 300;
const cache = getCache({ namespace: 'trixor-altcha' });

// Web3Forms free plans use a public form ID and require browser-side delivery.
// Release it to this form only after server verification, never on a failed check.
// Support the previous VITE_* settings while moving configuration to server-only names.
const defaultKey = process.env.WEB3FORMS_KEY?.trim() || process.env.VITE_WEB3FORMS_KEY?.trim() || 'fc0378bb-7356-4c57-9850-c8fc5e237b57';
const formKeys = {
  freight: process.env.WEB3FORMS_FREIGHT_KEY?.trim() || process.env.VITE_WEB3FORMS_FREIGHT_KEY?.trim() || defaultKey,
  careers: process.env.WEB3FORMS_CAREERS_KEY?.trim() || process.env.VITE_WEB3FORMS_CAREERS_KEY?.trim() || defaultKey,
};

function reply(body: object, status = 200) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });
}

async function verify(encoded: string, kind: string) {
  let payload: Payload;
  try {
    payload = JSON.parse(Buffer.from(encoded, 'base64').toString('utf8'));
  } catch {
    return false;
  }
  const signature = payload?.challenge?.signature;
  if (!signature || !/^[a-f0-9]{64}$/.test(signature) ||
      payload.challenge.parameters?.data?.kind !== kind || !payload.solution) return false;

  const secret = await cache.get(signature);
  if (typeof secret !== 'string') return false;
  const result = await verifySolution({
    challenge: payload.challenge, solution: payload.solution,
    deriveKey, hmacSignatureSecret: secret,
  });
  if (!result.verified || result.expired) return false;
  await cache.delete(signature);
  return true;
}

export default {
  async fetch(request: Request) {
    const kind = new URL(request.url).searchParams.get('kind');
    if (kind !== 'freight' && kind !== 'careers') return reply({ verified: false }, 400);
    try {
      if (request.method === 'GET') {
        // Each signed challenge has a separate short-lived key. No contact data is stored.
        const secret = randomBytes(32).toString('hex');
        const challenge = await createChallenge({
          algorithm: 'PBKDF2/SHA-256', cost: 2000, counter: randomInt(1200, 2400),
          deriveKey, data: { kind }, hmacSignatureSecret: secret,
          expiresAt: new Date(Date.now() + lifetime * 1000),
        });
        await cache.set(challenge.signature!, secret, { ttl: lifetime, name: 'ALTCHA' });
        return reply(challenge);
      }
      if (request.method !== 'POST') return reply({ verified: false }, 405);
      if (!request.headers.get('content-type')?.startsWith('application/json') ||
          Number(request.headers.get('content-length')) > 8192) return reply({ verified: false }, 400);
      const body = await request.json().catch(() => null);
      if (typeof body?.payload !== 'string' || body.payload.length > 4096 ||
          !(await verify(body.payload, kind))) return reply({ verified: false }, 403);
      return reply({ verified: true, formKey: formKeys[kind] });
    } catch {
      return reply({ verified: false }, 503);
    }
  },
};
