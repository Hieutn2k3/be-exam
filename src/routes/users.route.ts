import { Router } from 'express'
import { UserController } from '~/controllers/users.controller'
import { authentication } from '~/middleware/auth.middleware'
import { validate } from '~/middleware/validate.middleware'
import { AdminChangePasswordZod, UpdateStatusUserZod, UserZod } from '~/zods/users.zod'

const router = Router()
// router.post('/register', validate(UserZod, 'body'), UserController.registerUser)
router.post('/register', authentication, validate(UserZod, 'body'), UserController.registerUser)
router.get('/get-me', authentication, UserController.getMe)

router.get('/get-user', authentication, UserController.getListUser)
router.get('/get-all-user', authentication, UserController.getAllListUser)
router.get('/get-admin', authentication, UserController.getListAdmin)
router.post('/status', authentication, validate(UpdateStatusUserZod, 'body'), UserController.statusUser)
router.delete('/delete/:id', authentication, UserController.deleteUser)

router.post(
  '/admin-change-password/:id',
  authentication,
  validate(AdminChangePasswordZod, 'body'),
  UserController.adminChangePassword
)

const usersRouter = Router()
usersRouter.use('/users', router)

export { usersRouter }
