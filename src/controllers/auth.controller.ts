import { Request, Response } from 'express'
import { ref } from 'node:process'
import { StatusCode } from '~/enums/status-code.enum'
import { UserRole } from '~/enums/users.enum'
import { UsersModel } from '~/models/users.model'
import { BcryptService } from '~/service/bcrypt.service'
import { JwtService } from '~/service/jsonwebtoken.service'
import { LoginZodType } from '~/zods/auth.zod'

export const AuthController = {
  Login: async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body as LoginZodType

      // 1.kiểm tra user đã tồn tại chưa
      const existingUser = await UsersModel.findOne({ email })
      if (!existingUser) {
        return res.status(StatusCode.BAD_REQUEST).json({ error: 'Incorrect account information ' })
      }

      // 1.1 Kiểm tra xem user có được active không
      if (!existingUser.isActive) {
        return res.status(StatusCode.BAD_REQUEST).json({ error: 'Account is inactive. Please contact support.' })
      }

      // 2.so sánh password
      const isPasswordValid = await BcryptService.comparePassword(password, existingUser.password)
      if (!isPasswordValid) {
        return res.status(StatusCode.BAD_REQUEST).json({ error: 'Incorrect password' })
      }

      // 3.tạo access token và refresh token
      const ACCESS_TOKEN = JwtService.signToken({
        id: existingUser._id,
        email: existingUser.email,
        role: existingUser.role
      })
      const REFRESH_TOKEN = JwtService.signRefreshToken({
        id: existingUser._id,
        email: existingUser.email,
        role: existingUser.role
      })

      // 4.lưu refresh token vào db
      await UsersModel.updateOne({ _id: existingUser._id }, { $set: { refreshToken: REFRESH_TOKEN } })

      return res.status(StatusCode.OK).json({
        message: 'Login successful',
        data: {
          accessToken: ACCESS_TOKEN,
          refreshToken: REFRESH_TOKEN,
          role: existingUser.role
        }
      })
    } catch (error) {
      console.log(error)
      return res.status(StatusCode.INTERNAL_SERVER_ERROR).json({ error })
    }
  },
  Logout: async (req: Request, res: Response) => {
    const user = req.user
    if (!user || !user.id) {
      return res.status(StatusCode.UNAUTHORIZED).json({ message: 'Unauthorized !' })
    }
    try {
      await UsersModel.updateOne({ _id: user.id }, { $set: { refreshToken: '' } })
      return res.status(StatusCode.OK).json({ message: 'Logout successful' })
    } catch (error) {
      return res.status(StatusCode.INTERNAL_SERVER_ERROR).json({ error })
    }
  },
  RefreshToken: async (req: Request, res: Response) => {
    const { refreshToken } = req.body
    try {
      const decoded = JwtService.verifyRefreshToken(refreshToken)
      const existingUser = await UsersModel.findOne({ _id: decoded.id, refreshToken })
      if (!existingUser) {
        return res.status(StatusCode.UNAUTHORIZED).json({ message: 'Refresh token has expired. Please log in again.' })
      }
      const NEW_ACCESS_TOKEN = JwtService.signToken({
        id: existingUser._id,
        email: existingUser.email,
        role: existingUser.role
      })
      const NEW_REFRESH_TOKEN = JwtService.signRefreshToken({
        id: existingUser._id,
        email: existingUser.email,
        role: existingUser.role
      })

      await UsersModel.updateOne({ _id: existingUser._id }, { $set: { refreshToken: NEW_REFRESH_TOKEN } })
      return res.status(StatusCode.OK).json({
        message: 'Token refreshed successfully.',
        data: {
          accessToken: NEW_ACCESS_TOKEN,
          refreshToken: NEW_REFRESH_TOKEN,
          role: existingUser.role
        }
      })
    } catch (error) {
      return res.status(StatusCode.UNAUTHORIZED).json({ message: 'Unauthorized !' })
    }
  }
}
