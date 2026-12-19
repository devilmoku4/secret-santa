import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { createSession, jsonError, safeEqual } from '@/lib/auth';
const attempts = new Map();
export async function POST(req) {
  try {
    const { email, accessKey } = await req.json(); const normalized = String(email || '').trim().toLowerCase();
    const now = Date.now(); const record = attempts.get(normalized);
    if (record && record.until > now && record.count >= 8) return jsonError('Too many attempts. Try again in 15 minutes.', 429);
    await connectDB(); const user = await User.findOne({ email: normalized, role: 'player' }).select('+accessKey');
    if (!user || !user.isActive || !/^\d{4}$/.test(String(accessKey || '')) || !safeEqual(user.accessKey, accessKey)) {
      const next = record && record.until > now ? record : { count: 0, until: now + 900000 }; next.count += 1; attempts.set(normalized, next);
      return jsonError('Email or access key is incorrect', 401);
    }
    attempts.delete(normalized); await createSession(user, 'player'); return Response.json({ ok: true, role: 'player' });
  } catch { return jsonError('Unable to sign in', 500); }
}
