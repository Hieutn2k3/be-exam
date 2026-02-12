import mongoose, { Schema } from 'mongoose'

const ClassAdminSchema = new Schema(
  {
    adminId: {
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

export const ClassAdminModel = mongoose.model('Class_Admin', ClassAdminSchema)
