const mongoose = require('mongoose');
const slugify = require('slugify');

// A "segment" is one part of a multi-part thread (like Twitter thread segments)
const segmentSchema = new mongoose.Schema({
  content: {
    type: String,
    required: true,
    maxlength: [1000, 'Each segment cannot exceed 1000 characters'],
  },
  media: [
    {
      url: { type: String },
      type: { type: String, enum: ['image', 'gif', 'video'] },
      alt: { type: String, default: '' },
    },
  ],
  order: { type: Number, required: true },
});

const threadSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Thread title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    slug: {
      type: String,
      unique: true,
      index: true,
    },
    segments: {
      type: [segmentSchema],
      validate: [arr => arr.length >= 1, 'Thread must have at least one segment'],
    },
    tags: {
      type: [String],
      validate: [arr => arr.length <= 5, 'Cannot have more than 5 tags'],
      set: tags => tags.map(t => t.toLowerCase().trim()),
    },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    bookmarkedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    commentCount: { type: Number, default: 0 },
    shareCount: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },
    // Engagement score for trending (computed periodically)
    engagementScore: { type: Number, default: 0, index: true },
    isPublished: { type: Boolean, default: true },
    isPinned: { type: Boolean, default: false },
    isEdited: { type: Boolean, default: false },
    editedAt: { type: Date },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtuals
threadSchema.virtual('likeCount').get(function () {
  return this.likes.length;
});

threadSchema.virtual('isLiked').get(function () {
  // populated via lean query options or populated
  return false;
});

// Auto-generate slug before saving
threadSchema.pre('save', async function (next) {
  if (this.isModified('title')) {
    const base = slugify(this.title, { lower: true, strict: true });
    const suffix = Math.random().toString(36).substring(2, 7);
    this.slug = `${base}-${suffix}`;
  }
  next();
});

// Recalculate engagement score before saving
threadSchema.pre('save', function (next) {
  const likeWeight = 1;
  const commentWeight = 3;
  const shareWeight = 5;
  const viewWeight = 0.1;
  const ageHours = (Date.now() - this.createdAt) / (1000 * 60 * 60);
  const decayFactor = Math.max(0.1, 1 - ageHours / 168); // decay over 7 days

  this.engagementScore =
    (this.likes.length * likeWeight +
      this.commentCount * commentWeight +
      this.shareCount * shareWeight +
      this.viewCount * viewWeight) *
    decayFactor;

  next();
});

// Indexes
threadSchema.index({ createdAt: -1 });
threadSchema.index({ engagementScore: -1 });
threadSchema.index({ tags: 1 });
threadSchema.index({ author: 1, createdAt: -1 });
threadSchema.index({ title: 'text', 'segments.content': 'text' });

module.exports = mongoose.model('Thread', threadSchema);
