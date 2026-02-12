import { Request, Response } from 'express'
import { UserRole } from '~/enums/users.enum'
import { LogModel } from '~/models/log.model'
import { UsersModel } from '~/models/users.model'
import { BcryptService } from '~/service/bcrypt.service'
import { AdminChangePasswordZodType, UpdateStatusUserZodType, UserZodType } from '~/zods/users.zod'

export const UserController = {
  registerUser: async (req: Request, res: Response) => {
    try {
      const body = req.body as UserZodType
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
  },
  getListUser: async (req: Request, res: Response) => {
    try {
      const { page = '1', limit = '10', search = '', isActive } = req.query

      const pageNumber = Number(page)
      const limitNumber = Number(limit)
      const skip = (pageNumber - 1) * limitNumber

      // 🔍 Điều kiện query
      const filter: any = {
        role: UserRole.USER
      }

      // search theo name hoặc email
      if (search) {
        filter.$or = [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }]
      }

      // lọc active
      if (isActive !== undefined) {
        filter.isActive = isActive === 'active'
      }

      // query data
      const users = await UsersModel.find(filter)
        .select('-password -refreshToken -createdAt -updatedAt')
        .skip(skip)
        .limit(limitNumber)
        .sort({ createdAt: -1 })

      // đếm tổng
      const total = await UsersModel.countDocuments(filter)

      return res.status(200).json({
        message: 'Get user successfully',
        data: users,
        pagination: {
          page: pageNumber,
          limit: limitNumber,
          total,
          totalPages: Math.ceil(total / limitNumber)
        }
      })
    } catch (error) {
      return res.status(500).json({
        message: 'Error getting user',
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    }
  },
  getListAdmin: async (req: Request, res: Response) => {
    try {
      const { page = '1', limit = '10', search = '', isActive } = req.query

      const pageNumber = Number(page)
      const limitNumber = Number(limit)
      const skip = (pageNumber - 1) * limitNumber

      // 🔍 Điều kiện query
      const filter: any = {
        role: UserRole.ADMIN
      }

      // search theo name hoặc email
      if (search) {
        filter.$or = [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }]
      }

      // lọc active
      if (isActive !== undefined) {
        filter.isActive = isActive === 'active'
      }

      // query data
      const users = await UsersModel.find(filter)
        .select('-password -refreshToken -createdAt -updatedAt')
        .skip(skip)
        .limit(limitNumber)
        .sort({ createdAt: -1 })

      // đếm tổng
      const total = await UsersModel.countDocuments(filter)

      return res.status(200).json({
        message: 'Get user successfully',
        data: users,
        pagination: {
          page: pageNumber,
          limit: limitNumber,
          total,
          totalPages: Math.ceil(total / limitNumber)
        }
      })
    } catch (error) {
      return res.status(500).json({
        message: 'Error getting user',
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    }
  },
  getAllListUser: async (req: Request, res: Response) => {
    try {
      const filter: any = {
        role: UserRole.USER
      }

      // query data
      const users = await UsersModel.find(filter).select('-password -refreshToken -createdAt -updatedAt')

      return res.status(200).json({
        message: 'Get user successfully',
        data: users
      })
    } catch (error) {
      return res.status(500).json({
        message: 'Error getting user',
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    }
  },
  statusUser: async (req: Request, res: Response) => {
    try {
      if (req?.user?.role !== UserRole.SUPER_ADMIN) {
        return res.status(403).json({
          message: 'Forbidden: Cannot update a user with role different super_admin',
          error: 'Forbidden'
        })
      }
      const { isActive, _id } = req.body as UpdateStatusUserZodType

      await UsersModel.findByIdAndUpdate(_id, { isActive })
      await LogModel.create({
        userId: req?.user?.id,
        action: `Update USER status ->${isActive}<-`,
        ip: req.ip,
        userAgent: req.headers['user-agent'] || '',
        metadata: { isActive }
      })
      return res.status(200).json({
        message: 'Update successfully'
      })
    } catch (error) {
      return res.status(500).json({
        message: 'Update false',
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    }
  },
  deleteUser: async (req: Request, res: Response) => {
    try {
      const { id } = req.params

      if (req?.user?.role !== UserRole.SUPER_ADMIN) {
        return res.status(403).json({
          message: 'Forbidden: Cannot update a user with role different super_admin',
          error: 'Forbidden'
        })
      }

      const deletedUser = await UsersModel.findByIdAndDelete(id)
      if (!deletedUser) {
        return res.status(404).json({ message: 'User not found' })
      }
      await LogModel.create({
        userId: req?.user?.id,
        action: `Delete USER status ->${deletedUser.name}<-`,
        ip: req.ip,
        userAgent: req.headers['user-agent'] || '',
        metadata: deletedUser
      })
      return res.status(200).json({
        message: 'Delete successfully'
      })
    } catch (error) {
      return res.status(500).json({
        message: 'Delete false',
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    }
  },
  adminChangePassword: async (req: Request, res: Response) => {
    try {
      const { id } = req.params
      const { password } = req.body as AdminChangePasswordZodType
      if (req?.user?.role !== UserRole.SUPER_ADMIN) {
        return res.status(403).json({
          message: 'Forbidden: Cannot update a user with role different super_admin',
          error: 'Forbidden'
        })
      }

      const passwordHash = await BcryptService.hashPassword(password)

      await UsersModel.findByIdAndUpdate(
        id,
        {
          password: passwordHash
        },
        {
          new: true,
          runValidators: true
        }
      )

      return res.status(200).json({
        message: 'Change password successfully'
      })
    } catch (error) {
      return res.status(500).json({
        message: 'Change password false',
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    }
  }
}
