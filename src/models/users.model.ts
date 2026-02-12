import mongoose, { Schema } from 'mongoose'
import { UserRole } from '~/enums/users.enum'

const UsersSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: [...Object.values(UserRole)], default: UserRole.USER },
    avatar: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    refreshToken: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
)

export const UsersModel = mongoose.model('Users', UsersSchema)
