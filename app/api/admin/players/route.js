import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import Assignment from '@/models/Assignment';
import { requireUser, jsonError } from '@/lib/auth';
function key() { return String(Math.floor(1000 + Math.random() * 9000)); }
export async function GET() {
  try { await requireUser('admin'); await connectDB();
    const players = await User.find({ role: 'player' }).select('name email isActive createdAt').sort({ createdAt: -1 }).lean();
    const state = await (await import('@/models/SecretSantaState')).default.findOne({ key: 'main' });
    return Response.json({ players, drawCompleted: !!state?.drawCompleted });
  } catch { return jsonError('Unauthorized', 401); }
}
export async function POST(req) {
  try { await requireUser('admin'); await connectDB();
    const state = await (await import('@/models/SecretSantaState')).default.findOne({ key: 'main' });
    if (state?.drawCompleted || state?.drawInProgress) return jsonError('Players cannot be changed after the draw', 409);
    const { name, email } = await req.json();
    const cleanName = String(name || '').trim(); const cleanEmail = String(email || '').trim().toLowerCase();
    if (cleanName.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return jsonError('Enter a valid name and email');
    if (await User.exists({ email: cleanEmail })) return jsonError('This email already exists', 409);
    let accessKey; for (let i = 0; i < 30; i++) { const candidate = key(); if (!await User.exists({ accessKey: candidate, role: 'player' })) { accessKey = candidate; break; } }
    if (!accessKey) return jsonError('Could not generate a unique access key', 500);
    const player = await User.create({ name: cleanName, email: cleanEmail, accessKey, role: 'player' });
    return Response.json({ player: { id: player._id, name: player.name, email: player.email }, accessKey }, { status: 201 });
  } catch { return jsonError('Unauthorized or unable to add player', 401); }
}
