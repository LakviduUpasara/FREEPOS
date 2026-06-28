import type { AuthTokenPayload, AuthUser } from "@/types/auth";
import { SignJWT, jwtVerify } from "jose";

const AUTH_COOKIE_NAME = "spare_parts_auth";
const DEFAULT_JWT_EXPIRES_IN = "12h";

function getAuthSecret() {
  const secret = process.env.AUTH_SECRET || "dev-only-secret-change-me";
  return new TextEncoder().encode(secret);
}

export function getAuthCookieName() {
  return AUTH_COOKIE_NAME;
}

export async function signAuthToken(payload: AuthTokenPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(DEFAULT_JWT_EXPIRES_IN)
    .sign(getAuthSecret());
}

export async function verifyAuthToken(token: string) {
  const { payload } = await jwtVerify<AuthTokenPayload>(token, getAuthSecret());
  return payload;
}

export function tokenPayloadToUser(payload: AuthTokenPayload): AuthUser {
  return {
    id: payload.sub,
    fullName: payload.fullName,
    email: payload.email,
    role: payload.role,
    status: payload.status,
  };
}
