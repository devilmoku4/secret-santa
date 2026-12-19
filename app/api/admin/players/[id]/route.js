import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import Assignment from '@/models/Assignment';
import State from '@/models/SecretSantaState';
import { requireUser, jsonError } from '@/lib/auth';
export async function PATCH(req, { params }) {
  try { await requireUser('admin'); await connectDB(); const { id } = await params;
    const state = await State.findOne({ key: 'main' }); if (state?.drawCompleted || state?.drawInProgress) return jsonError('Players cannot be changed after the draw', 409);
    const { isActive } = await req.json(); const player = await User.findOneAndUpdate({ _id: id, role: 'player' }, { isActive: !!isActive }, { new: true }).select('name email isActive');
    if (!player) return jsonError('Player not found', 404); return Response.json({ player });
  } catch { return jsonError('Unauthorized', 401); }
}
export async function DELETE(req, { params }) {
  try { await requireUser('admin'); await connectDB(); const { id } = await params;
    const state = await State.findOne({ key: 'main' }); if (state?.drawCompleted || state?.drawInProgress) return jsonError('Players cannot be removed after the draw', 409);
    const player = await User.findOneAndDelete({ _id: id, role: 'player' }); if (!player) return jsonError('Player not found', 404);
    await Assignment.deleteMany({ $or: [{ giver: id }, { recipient: id }] }); return Response.json({ ok: true });
  } catch { return jsonError('Unauthorized', 401); }
}
