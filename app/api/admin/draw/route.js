import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import Assignment from '@/models/Assignment';
import State from '@/models/SecretSantaState';
import { requireUser, jsonError } from '@/lib/auth';
function shuffle(items) { const a = [...items]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export async function POST() {
  try {
    await requireUser('admin'); await connectDB();
    await State.updateOne({ key: 'main' }, { $setOnInsert: { drawCompleted: false, drawInProgress: false } }, { upsert: true });
    const state = await State.findOneAndUpdate({ key: 'main', drawCompleted: false, drawInProgress: false }, { $set: { drawInProgress: true } }, { new: true });
    if (!state) return jsonError('The draw has already been completed or is running', 409);
    const players = await User.find({ role: 'player', isActive: true }).select('_id');
    if (players.length < 2) { await State.updateOne({ key: 'main' }, { $set: { drawInProgress: false } }); return jsonError('Add at least two active players before drawing'); }
    const ids = players.map(p => p._id.toString()); let recipients = shuffle(ids);
    for (let attempt = 0; attempt < 100 && recipients.some((id, i) => id === ids[i]); attempt++) recipients = shuffle(ids);
    if (recipients.some((id, i) => id === ids[i])) recipients = [...ids.slice(1), ids[0]];
    await Assignment.deleteMany({}); await Assignment.insertMany(ids.map((giver, i) => ({ giver, recipient: recipients[i] })));
    await State.updateOne({ key: 'main' }, { $set: { drawCompleted: true, drawInProgress: false, drawnAt: new Date() } });
    return Response.json({ ok: true, playerCount: ids.length });
  } catch { await connectDB(); await State.updateOne({ key: 'main' }, { $set: { drawInProgress: false } }); return jsonError('Draw could not be completed', 500); }
}
