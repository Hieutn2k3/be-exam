import jwt from 'jsonwebtoken'
import { envConfig } from '~/config/env'
import { JwtPayload } from '~/types/jwt.type'

export const JwtService = {
  signToken: (payload: object): string => {
    return jwt.sign(payload, envConfig.JWT_SECRET, {
      expiresIn: envConfig.TOKEN_EXPIRES_IN as '1h' | '1m' | '1d' | '7d' | '30d'
    })
  },

  verifyToken: (token: string): JwtPayload => {
    try {
      return jwt.verify(token, envConfig.JWT_SECRET) as JwtPayload
    } catch (error) {
      throw new Error('Invalid or expired token')
    }
  },

  signRefreshToken: (payload: object): string => {
    return jwt.sign(payload, envConfig.JWT_SECRET, {
      expiresIn: envConfig.REFRESH_TOKEN_EXPIRES_IN as '1h' | '1d' | '7d' | '30d'
    })
  },

  verifyRefreshToken: (token: string): JwtPayload => {
    try {
      return jwt.verify(token, envConfig.JWT_SECRET) as JwtPayload
    } catch (error) {
      throw new Error('Invalid or expired token')
    }
  }
}
