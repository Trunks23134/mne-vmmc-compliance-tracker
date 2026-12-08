export interface AuthSessionClaims {
  sessionId: string;
  expiresAt: number;
}

const SESSION_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function readAuthSessionClaims(
  accessToken: string,
): AuthSessionClaims | null {
  const parts = accessToken.split('.');
  if (parts.length !== 3 || !parts[1]) return null;

  try {
    const claims = JSON.parse(
      Buffer.from(parts[1], 'base64').toString('utf8'),
    ) as Record<string, unknown>;
    if (
      typeof claims.session_id !== 'string' ||
      !SESSION_ID_PATTERN.test(claims.session_id) ||
      typeof claims.exp !== 'number' ||
      !Number.isSafeInteger(claims.exp)
    ) {
      return null;
    }

    return { sessionId: claims.session_id, expiresAt: claims.exp };
  } catch {
    return null;
  }
}
