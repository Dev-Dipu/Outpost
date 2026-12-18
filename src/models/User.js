import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    handle: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      default: '',
      trim: true,
      lowercase: true,
      index: true,
    },
    deviceIds: {
      type: [String],
      default: [],
      index: true,
    },
    fingerprints: {
      type: [String],
      default: [],
      index: true,
    },
    knownIps: {
      type: [String],
      default: [],
      index: true,
    },
    visitorTokens: {
      type: [String],
      default: [],
      index: true,
    },
    appreciatedPortfolioIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Portfolio',
      },
    ],
    submittedPortfolioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Portfolio',
      default: null,
    },
    lastIp: {
      type: String,
      default: '',
    },
    lastDeviceId: {
      type: String,
      default: '',
    },
    lastFingerprint: {
      type: String,
      default: '',
    },
    lastUserAgent: {
      type: String,
      default: '',
    },
    lastSeenAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
)

export const User = mongoose.models.User || mongoose.model('User', userSchema)
