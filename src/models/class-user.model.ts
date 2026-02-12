import mongoose, { Schema } from 'mongoose'

const ClassUserSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    classId: {
      type: Schema.Types.ObjectId,
      ref: 'Class',
      required: true
    }
  },
  { timestamps: true }
)

export const ClassUserModel = mongoose.model('Class_User', ClassUserSchema)
