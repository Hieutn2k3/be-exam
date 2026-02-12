import { Router } from 'express'
import { AuthController } from '~/controllers/auth.controller'
import { authentication } from '~/middleware/auth.middleware'
import { validate } from '~/middleware/validate.middleware'
import { LoginZod, RefreshTokenZod } from '~/zods/auth.zod'

const router = Router()
router.post('/login', validate(LoginZod, 'body'), AuthController.Login)
router.post('/refresh', validate(RefreshTokenZod, 'body'), AuthController.RefreshToken)
router.get('/logout', authentication, AuthController.Logout)

const AuthRoutes = Router()
AuthRoutes.use('/auth', router)

export { AuthRoutes }
