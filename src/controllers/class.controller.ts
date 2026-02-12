import { ClassModel } from '~/models/class.model'
import { Request, Response } from 'express'
import { LogModel } from '~/models/log.model'
import { CreateClassZodType } from '~/zods/class.zod'
import { UserRole } from '~/enums/users.enum'

const ClassController = {
  createClass: async (req: Request, res: Response) => {
    try {
      if (req?.user?.role !== UserRole.SUPER_ADMIN) {
        return res.status(403).json({
          message: 'Forbidden: Cannot update a user with role different super_admin',
          error: 'Forbidden'
        })
      }
      const { name } = req.body as CreateClassZodType
      await ClassModel.create({ name })
      await LogModel.create({
        userId: req?.user?.id,
        action: `CREATE CLASS ->${name}<-`,
        ip: req.ip,
        userAgent: req.headers['user-agent'] || '',
        metadata: req.body
      })
      return res.status(201).json({
        message: 'Create registered successfully'
      })
    } catch (error) {
      return res.status(500).json({
        message: 'Error getting user',
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    }
  }
}

export default ClassController
