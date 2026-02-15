import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import connectDB from './config/database';
import { connectRedis } from './config/redis';
import authRoutes from './routes/authRoutes'
import taskRoutes from './routes/taskRoutes'
const app = express();

dotenv.config()

connectDB();

connectRedis();

app.use(cors())

app.use(express.json())

app.use(express.urlencoded({ extended: true }));

app.use('/api/auth',authRoutes)
app.use('/api/tasks',taskRoutes)

app.get('/',(req,res)=>{
    res.json("Task Tracker")
})

const PORT = process.env.PORT || 5000;

app.listen(PORT, ()=>{
    console.log("running...")
})

