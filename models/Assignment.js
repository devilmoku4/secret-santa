import mongoose from 'mongoose';
const AssignmentSchema = new mongoose.Schema({
  giver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  revealedAt: { type: Date, default: null }
}, { timestamps: true });
AssignmentSchema.index({ giver: 1 }, { unique: true });
AssignmentSchema.index({ recipient: 1 }, { unique: true });
export default mongoose.models.Assignment || mongoose.model('Assignment', AssignmentSchema);
