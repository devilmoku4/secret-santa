import { safeEqual, createSession, jsonError } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
export async function POST(req) {
  try {
    const { email, password } = await req.json();
    if (!safeEqual(String(email || '').trim().toLowerCase(), String(process.env.ADMIN_EMAIL || '').trim().toLowerCase()) || !safeEqual(password || '', process.env.ADMIN_PASSWORD || '')) return jsonError('Invalid admin credentials', 401);
    await connectDB();
    let admin = await User.findOne({ email: process.env.ADMIN_EMAIL.toLowerCase(), role: 'admin' });
    if (!admin) admin = await User.create({ name: 'Secret Santa Host', email: process.env.ADMIN_EMAIL.toLowerCase(), accessKey: 'ADMIN', role: 'admin' });
    await createSession(admin, 'admin');
    return Response.json({ ok: true, role: 'admin' });
  } catch { return jsonError('Unable to sign in', 500); }
}
