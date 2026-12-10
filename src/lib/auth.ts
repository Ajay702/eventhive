import "server-only";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "./db";
import { SESSION_COOKIE, SESSION_MAX_AGE, signSession, verifySession, type SessionPayload } from "./session";

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function createSession(payload: SessionPayload) {
  const token = await signSession(payload);
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function destroySession() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

export async function getSession() {
  const jar = await cookies();
  return verifySession(jar.get(SESSION_COOKIE)?.value);
}

/**
 * Returns the logged-in, active organization or null.
 * The DB lookup (not just the token) is what makes deactivation by an admin take effect immediately.
 */
export async function getCurrentOrg() {
  const session = await getSession();
  if (!session || session.role !== "org") return null;
  const org = await prisma.organization.findUnique({
    where: { id: session.sub },
    select: { id: true, name: true, email: true, phone: true, logoUrl: true, description: true, isActive: true },
  });
  if (!org || !org.isActive) return null;
  return org;
}

export async function getCurrentAdmin() {
  const session = await getSession();
  if (!session || session.role !== "admin") return null;
  return prisma.admin.findUnique({ where: { id: session.sub }, select: { id: true, name: true, email: true } });
}

/** For server components: redirect to login when there is no organization session. */
export async function requireOrgPage() {
  const org = await getCurrentOrg();
  if (!org) redirect("/login");
  return org;
}

export async function requireAdminPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
