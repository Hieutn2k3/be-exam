import { Router } from 'express'
import ClassController from '~/controllers/class.controller'
import { authentication } from '~/middleware/auth.middleware'
import { validate } from '~/middleware/validate.middleware'
import { CreateClassZod } from '~/zods/class.zod'

const router = Router()
router.post('/create', authentication, validate(CreateClassZod, 'body'), ClassController.createClass)

const ClassRoutes = Router()
ClassRoutes.use('/classes', router)

export { ClassRoutes }
