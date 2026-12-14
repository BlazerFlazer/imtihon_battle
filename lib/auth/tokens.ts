/*
 * Signed session tokens (HS256). Edge-safe: used by middleware as well as route handlers.
 * The website keeps its token in an httpOnly cookie; the Mini App holds a short-lived one in memory.
 */
import { jwtVerify, SignJWT } from 'jose';
import type { Role } from '@/lib/shared/auth';

export type SessionKind = 'web' | 'tma';

export interface SessionClaims {
  userId: string;
  role: Role;
  kind: SessionKind;
}

const ISSUER = 'imtihon-battle';
export const WEB_SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;
export const TMA_SESSION_MAX_AGE_SECONDS = 60 * 60;

const maxAgeFor: Record<SessionKind, number> = {
  web: WEB_SESSION_MAX_AGE_SECONDS,
  tma: TMA_SESSION_MAX_AGE_SECONDS,
};

let cachedKey: { secret: string; key: Uint8Array } | null = null;

function signingKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      'SESSION_SECRET must be set to at least 32 random characters (see .env.example).',
    );
  }
  if (cachedKey?.secret !== secret) cachedKey = { secret, key: new TextEncoder().encode(secret) };
  return cachedKey.key;
}

export async function signSession(
  claims: SessionClaims,
): Promise<{ token: string; expiresAt: Date }> {
  const maxAge = maxAgeFor[claims.kind];
  const expiresAt = new Date(Date.now() + maxAge * 1000);
  const token = await new SignJWT({ role: claims.role })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setSubject(claims.userId)
    .setIssuer(ISSUER)
    .setAudience(claims.kind)
    .setIssuedAt()
    .setExpirationTime(Math.floor(expiresAt.getTime() / 1000))
    .sign(signingKey());
  return { token, expiresAt };
}

/** Returns null for anything invalid: bad signature, wrong audience, expired, malformed. */
export async function verifySession(
  token: string,
  kind: SessionKind,
): Promise<SessionClaims | null> {
  try {
    const { payload } = await jwtVerify(token, signingKey(), {
      issuer: ISSUER,
      audience: kind,
      algorithms: ['HS256'],
    });
    const role = payload.role;
    if (typeof payload.sub !== 'string' || (role !== 'STUDENT' && role !== 'ADMIN')) return null;
    return { userId: payload.sub, role, kind };
  } catch {
    return null;
  }
}
