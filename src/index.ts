import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import { envConfig } from '~/config/env'
import { connectMongoDB } from '~/connect/mongodb'
import { usersRouter } from '~/routes/users.route'
import { AuthRoutes } from '~/routes/auth.route'
import { ClassRoutes } from '~/routes/class.route'
import cookieParser from 'cookie-parser'

const app = express()

const port = envConfig.PORT

//Start cấu hình CORS
const corsOptions = {
  origin: ['http://localhost:3000', 'http://192.168.1.17:3000'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true // cho phép gửi cookie / token
}
app.use(cors(corsOptions))
//End cấu hình CORS

// Start cấu hình Helmet
app.use(helmet())
// End cấu hình Helmet

// Start cấu hình morgan
app.use(morgan(envConfig.NODE_ENV === 'development' ? 'dev' : 'combined'))
// End cấu hình morgan

// Start cấu hình trả ra json
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
// End cấu hình trả ra json

// Start cấu hình cookie parser
app.use(cookieParser())
// End cấu hình cookie parser

// connect to DB
connectMongoDB(envConfig.MONGODB_URI)
// connect to DB

// Routes
const routes = [usersRouter, AuthRoutes, ClassRoutes]
app.use('/api', ...routes)

app.listen(port, () => {
  console.log(`Example app listening on port http://localhost:${port}`)
})
