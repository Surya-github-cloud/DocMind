import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false, // Don't return password in queries by default
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters'],
  },
  settings: {
    language: { type: String, default: 'English' },
    notifications: { type: Boolean, default: true },
    autoSave: { type: Boolean, default: true },
    studyReminders: { type: Boolean, default: false },
    aiProvider: { type: String, enum: ['gemini', 'ollama'], default: 'gemini' },
    ollamaEndpoint: { type: String, default: 'http://localhost:11434' },
  },
  refreshToken: { type: String, select: false },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Hash password before saving
// Mongoose 9: middleware must be async and return a promise (no `next` callback)
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Virtual for document count (populated later)
userSchema.virtual('documentCount', {
  ref: 'Document',
  localField: '_id',
  foreignField: 'userId',
  count: true,
});

export default mongoose.model('User', userSchema);
