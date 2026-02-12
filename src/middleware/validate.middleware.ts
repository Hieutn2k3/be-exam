import { Request, Response, NextFunction } from 'express'
import { ZodTypeAny, ZodError } from 'zod'
import { StatusCode } from '~/enums/status-code.enum'

export const validate =
  (schema: ZodTypeAny, type: 'body' | 'query' | 'params' = 'body') =>
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = req[type] ?? {} // đảm bảo không undefined
      schema.parse(data)
      next()
    } catch (error: unknown) {
      if (error instanceof ZodError) {
        const groupedErrors: Record<string, string[]> = {}
        error.issues.forEach((err) => {
          const field = err.path.join('.') || 'root'
          if (!groupedErrors[field]) groupedErrors[field] = []
          groupedErrors[field].push(err.message)
        })
        return res.status(StatusCode.BAD_REQUEST).json({
          message: 'Validation error',
          error: Object.values(groupedErrors).flat().join(', ')
        })
      }

      return res.status(StatusCode.INTERNAL_SERVER_ERROR).json({
        message: 'Internal server error',
        error
      })
    }
  }
