import mongoose from 'mongoose';
const StateSchema = new mongoose.Schema({
  key: { type: String, unique: true, default: 'main' },
  drawCompleted: { type: Boolean, default: false },
  drawInProgress: { type: Boolean, default: false },
  drawnAt: { type: Date, default: null }
}, { timestamps: true });
export default mongoose.models.SecretSantaState || mongoose.model('SecretSantaState', StateSchema);
