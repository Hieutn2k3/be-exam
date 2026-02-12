import mongoose, { Schema } from 'mongoose'

const ClassSchema = new Schema(
  {
    name: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
)

export const ClassModel = mongoose.model('Class', ClassSchema)
