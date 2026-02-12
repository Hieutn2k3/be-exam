import { Request, Response } from 'express'
import { UserRole } from '~/enums/users.enum'
import { LogModel } from '~/models/log.model'
import { UsersModel } from '~/models/users.model'
import { BcryptService } from '~/service/bcrypt.service'
import { UserZodType } from '~/zods/users.zod'

export const UserController = {
  registerUser: async (req: Request, res: Response) => {
    try {
      const body = req.body as UserZodType
      console.log('req user', req.user)
      // forbidden create user with role super admin
      if (body.role === UserRole.SUPER_ADMIN) {
        return res.status(403).json({
          message: 'Forbidden: Cannot create a user with role super_admin',
          error: 'Forbidden'
        })
      }

      // 1.check email exist
      const existingUser = await UsersModel.findOne({ email: body.email })
      if (existingUser) {
        return res.status(400).json({
          message: 'Email already exists',
          error: 'Email already exists'
        })
      }

      // 2.brypt password trước khi lưu vào database
      const passwordHash = await BcryptService.hashPassword(body.password)

      // 3.save user to database
      const user = {
        ...body,
        password: passwordHash
      }
      await UsersModel.create(user)

      // 4. save log
      await LogModel.create({
        userId: req?.user?.id,
        action: `CREATE USER ->${user.name}<-`,
        ip: req.ip,
        userAgent: req.headers['user-agent'] || '',
        metadata: user
      })

      res.status(201).json({
        message: 'User registered successfully',
        data: body
      })
    } catch (error) {
      res.status(500).json({
        message: 'Error registering user',
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    }
  },
  getMe: async (req: Request, res: Response) => {
    try {
      const user = await UsersModel.findById(req.user?.id).select('-password -refreshToken -createdAt -updatedAt')
      return res.status(200).json({
        message: 'Get user successfully',
        data: user
      })
    } catch (error) {
      return res.status(500).json({
        message: 'Error getting user',
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    }
  }
}
