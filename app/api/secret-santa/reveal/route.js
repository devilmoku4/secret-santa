import connectDB from '@/lib/mongodb';
import Assignment from '@/models/Assignment';
import State from '@/models/SecretSantaState';
import { requireUser, jsonError } from '@/lib/auth';
export async function GET() {
  try { const user = await requireUser('player'); await connectDB();
    const state = await State.findOne({ key: 'main' }); if (!state?.drawCompleted) return Response.json({ ready: false });
    const assignment = await Assignment.findOne({ giver: user._id }).populate('recipient', 'name');
    if (!assignment) return jsonError('Your assignment was not found', 404);
    if (!assignment.revealedAt) return Response.json({ ready: true, revealed: false });
    return Response.json({ ready: true, revealed: true, recipientName: assignment.recipient.name });
  } catch { return jsonError('Unauthorized', 401); }
}
export async function POST() {
  try { const user = await requireUser('player'); await connectDB();
    const state = await State.findOne({ key: 'main' }); if (!state?.drawCompleted) return jsonError('The Secret Santa draw is not ready', 409);
    const assignment = await Assignment.findOneAndUpdate({ giver: user._id, revealedAt: null }, { $set: { revealedAt: new Date() } }, { new: true }).populate('recipient', 'name');
    const existing = assignment || await Assignment.findOne({ giver: user._id }).populate('recipient', 'name');
    if (!existing) return jsonError('Your assignment was not found', 404);
    return Response.json({ revealed: true, recipientName: existing.recipient.name });
  } catch { return jsonError('Unauthorized', 401); }
}
