import 'express'

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string
        email: string
        role: 'user' | 'admin' | 'super_admin'
        idToken: string
        iat: number
        exp: number
      }
    }
  }
}
