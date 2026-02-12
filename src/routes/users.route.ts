import { Router } from 'express'
import { UserController } from '~/controllers/users.controller'
import { authentication } from '~/middleware/auth.middleware'
import { validate } from '~/middleware/validate.middleware'
import { UserZod } from '~/zods/users.zod'

const router = Router()
router.post('/register', authentication, validate(UserZod, 'body'), UserController.registerUser)
router.get('/get-me', authentication, UserController.getMe)

const usersRouter = Router()
usersRouter.use('/users', router)

export { usersRouter }
