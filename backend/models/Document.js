import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  name: { type: String, required: true, trim: true },
  originalName: { type: String, required: true },
  mimeType: { type: String, required: true },
  size: { type: Number, required: true },
  storagePath: { type: String },
  content: { type: String, default: '' },
  tags: [{ type: String, trim: true }],
  processed: { type: Boolean, default: false },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Compound indexes for common queries
documentSchema.index({ userId: 1, createdAt: -1 });
documentSchema.index({ userId: 1, name: 1 });

export default mongoose.model('Document', documentSchema);
