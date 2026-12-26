/**
 * Team 401 sign-in for the docs site.
 *
 *   1. /auth/start sends the browser to auth.team401.org with a PKCE challenge.
 *   2. auth.team401.org checks the member and returns a one-time code.
 *   3. /auth/callback swaps the code for the member's identity and sets a cookie.
 *
 * The session is a signed cookie, so this site needs no database. It is short on
 * purpose. When it runs out, the browser goes through step 1 again, which is
 * where removed members and central sign-outs are caught. People who are still
 * signed in come straight back without typing anything.
 */

const APPLICATION = 'docs';
const SESSION_COOKIE = '__Host-team401_docs_session';
const FLOW_COOKIE = '__Host-team401_docs_flow';
const SESSION_SECONDS = 4 * 60 * 60;

interface Flow {
  state: string;
  verifier: string;
  redirectUri: string;
  next: string;
}

interface Exchange {
  error?: string;
  changeUrl?: string;
  onboardingUrl?: string;
  memberId?: string;
}

export function authOrigin(url: URL) {
  return url.hostname === 'docs.team401.org'
    ? 'https://auth.team401.org'
    : 'https://auth-staging.team401.org';
}

/** Allow only a path on this site, and never one that restarts sign-in. */
export function safeNextPath(value: string | null | undefined) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return '/';
  if (value.startsWith('/auth/') || value.includes('\\')) return '/';
  for (const character of value) {
    const code = character.charCodeAt(0);
    if (code < 0x20 || code === 0x7f) return '/';
  }
  return value;
}

function base64url(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/u, '');
}

const randomToken = (size: number) => base64url(crypto.getRandomValues(new Uint8Array(size)));

const sha256 = async (text: string) =>
  new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));

function readCookie(request: Request, name: string) {
  const entry = request.headers
    .get('cookie')
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));
  return entry?.slice(name.length + 1) || null;
}

const cookie = (name: string, value: string, maxAge: number) =>
  `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;

function redirect(location: string, cookies: string[] = []) {
  const headers = new Headers({ location, 'cache-control': 'no-store' });
  for (const value of cookies) headers.append('set-cookie', value);
  return new Response(null, { status: 303, headers });
}

async function signingKey(secret: string | undefined) {
  if (!secret || secret.length < 32) throw new Error('SESSION_SECRET is missing or too short.');
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

/** The host is part of the signature, so a preview's cookie never works on the live site. */
const signedText = (host: string, payload: string) =>
  new TextEncoder().encode(`${SESSION_COOKIE}:${host}:${payload}`);

/** The cookie is `<expiry>.<member>.<signature>`. */
async function createSession(host: string, memberId: string, secret: string | undefined) {
  const expires = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const payload = `${expires}.${base64url(new TextEncoder().encode(memberId))}`;
  const signature = await crypto.subtle.sign('HMAC', await signingKey(secret), signedText(host, payload));
  return `${payload}.${base64url(new Uint8Array(signature))}`;
}

/** True when the browser has a live docs session. Throws if the secret is not set. */
export async function isSignedIn(request: Request, secret: string | undefined) {
  const key = await signingKey(secret);
  const parts = /^((\d{1,12})\.[\w-]+)\.([\w-]{43})$/u.exec(readCookie(request, SESSION_COOKIE) ?? '');
  if (!parts || Number(parts[2]) * 1000 <= Date.now()) return false;
  const signature = Uint8Array.from(
    atob(parts[3].replaceAll('-', '+').replaceAll('_', '/')),
    (character) => character.charCodeAt(0),
  );
  return crypto.subtle.verify('HMAC', key, signature, signedText(new URL(request.url).host, parts[1]));
}

export async function startSignIn(request: Request, next: string) {
  const url = new URL(request.url);
  const flow: Flow = {
    state: randomToken(24),
    verifier: randomToken(32),
    redirectUri: `${url.origin}/auth/callback`,
    next: safeNextPath(next),
  };
  const authorize = new URL('/authorize', authOrigin(url));
  authorize.search = new URLSearchParams({
    application: APPLICATION,
    redirect_uri: flow.redirectUri,
    state: flow.state,
    code_challenge: base64url(await sha256(flow.verifier)),
    code_challenge_method: 'S256',
  }).toString();
  return redirect(authorize.toString(), [
    cookie(FLOW_COOKIE, encodeURIComponent(JSON.stringify(flow)), 600),
  ]);
}

function readFlow(request: Request): Flow | null {
  try {
    const flow = JSON.parse(decodeURIComponent(readCookie(request, FLOW_COOKIE) ?? ''));
    return [flow.state, flow.verifier, flow.redirectUri, flow.next].every(
      (value) => typeof value === 'string' && value,
    )
      ? flow
      : null;
  } catch {
    return null;
  }
}

export function messagePage(status: number, title: string, message: string, link?: string) {
  return new Response(
    `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <title>${title}</title>
  </head>
  <body style="font:16px/1.5 system-ui,sans-serif;margin:3rem auto;max-width:32rem;padding:0 1rem">
    <h1>${title}</h1>
    <p>${message}</p>
    ${link ? `<p><a href="${link}">Try again</a></p>` : ''}
  </body>
</html>`,
    { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } },
  );
}

const failed = (message: string, status = 400) =>
  messagePage(status, 'Sign-in did not finish', message, '/auth/start');

/** The auth service can ask for a new password or a profile before it lets a member in. */
function stepAtAuth(value: string | undefined, url: URL) {
  if (!value || !URL.canParse(value)) return null;
  const target = new URL(value);
  if (target.origin !== authOrigin(url)) return null;
  target.searchParams.set('return_to', url.toString());
  return redirect(target.toString());
}

export async function finishSignIn(request: Request, secret: string | undefined) {
  const url = new URL(request.url);
  const flow = readFlow(request);
  const code = url.searchParams.get('code');
  if (!flow || !code || url.searchParams.get('state') !== flow.state)
    return failed('The sign-in response did not match this browser.');

  const response = await fetch(`${authOrigin(url)}/api/exchange`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      application: APPLICATION,
      code,
      codeVerifier: flow.verifier,
      redirectUri: flow.redirectUri,
    }),
  }).catch(() => null);
  const identity: Exchange | null = response
    ? await response.json<Exchange>().catch(() => null)
    : null;

  const step = stepAtAuth(identity?.changeUrl ?? identity?.onboardingUrl, url);
  if (step) return step;
  if (response?.status === 403) return failed('This account cannot open 401 Docs.', 403);
  if (!response?.ok || !identity?.memberId)
    return failed('Team 401 could not finish the sign-in.');

  return redirect(new URL(safeNextPath(flow.next), url).toString(), [
    cookie(FLOW_COOKIE, '', 0),
    cookie(SESSION_COOKIE, await createSession(url.host, identity.memberId, secret), SESSION_SECONDS),
  ]);
}
