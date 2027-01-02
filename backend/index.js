import express from "express"
import dotenv from "dotenv"
import connectDb from "./config/db.js"
import cors from "cors"
import CookieParser from "cookie-parser"
import authRouter from "./routes/auth.routes.js"
import userRouter from "./routes/user.routes.js"
import postRouter from "./routes/post.routes.js"
import loopRouter from "./routes/loop.routes.js"
import storyRouter from "./routes/story.routes.js"
import messageRouter from "./routes/message.routes.js"
import notificationRouter from "./routes/notification.routes.js"
import { initSocket } from "./socket.js"



dotenv.config()



const app=express()
const port=process.env.PORT ||5000
app.use(cors({
    origin: [
        "http://localhost:5173",
        "https://instasphere-16zj.onrender.com"
    ],
    credentials: true
}))
app.use(express.json())
app.use(CookieParser())
app.use("/api/auth",authRouter)
app.use("/api/user",userRouter)
app.use("/api/post", postRouter)
app.use("/api/loop", loopRouter)
app.use("/api/story", storyRouter)
app.use("/api/message", messageRouter)
app.use("/api/notification", notificationRouter)

const server = initSocket(app)

server.listen(port,()=>{
    connectDb()
    console.log(`server started on port ${port}`)
})


