import { cookies } from 'next/headers';
import { randomBytes, timingSafeEqual } from 'crypto';
import connectDB from './mongodb';
import Session from '@/models/Session';
import User from '@/models/User';
const COOKIE = 'santas_session';
export async function createSession(user, role) {
  await connectDB();
  const token = randomBytes(32).toString('hex');
  await Session.create({ token, user: user._id, role, expiresAt: new Date(Date.now() + 7 * 86400000) });
  const jar = await cookies();
  jar.set(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 7 * 86400 });
}
export async function getCurrentUser() {
  await connectDB();
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  const session = await Session.findOne({ token, expiresAt: { $gt: new Date() } });
  if (!session) return null;
  const user = await User.findById(session.user);
  if (!user || !user.isActive) return null;
  return { _id: user._id.toString(), name: user.name, email: user.email, role: session.role };
}
export async function requireUser(role) {
  const user = await getCurrentUser();
  if (!user || (role && user.role !== role)) throw new Error('UNAUTHORIZED');
  return user;
}
export async function destroySession() {
  await connectDB(); const jar = await cookies(); const token = jar.get(COOKIE)?.value;
  if (token) await Session.deleteOne({ token }); jar.delete(COOKIE);
}
export function jsonError(message, status = 400) { return Response.json({ error: message }, { status }); }
export function safeEqual(a, b) {
  const left = Buffer.from(String(a)); const right = Buffer.from(String(b));
  return left.length === right.length && timingSafeEqual(left, right);
}
