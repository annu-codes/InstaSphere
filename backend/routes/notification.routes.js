import express from "express"
import isAuth from "../middlewares/isAuth.js"
import { getNotifications, markAllRead } from "../controllers/notification.controllers.js"

const notificationRouter = express.Router()

notificationRouter.get("/", isAuth, getNotifications)
notificationRouter.patch("/read", isAuth, markAllRead)

export default notificationRouter
