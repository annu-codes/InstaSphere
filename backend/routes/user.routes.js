import express from "express"
import isAuth from "../middlewares/isAuth.js"
import {
  getCurrentUser,
  suggestedUsers,
  editProfile,
  getProfile,
  follow,
  searchUsers,
} from "../controllers/user.controllers.js"
import { upload } from "../middlewares/multer.js"

const userRouter = express.Router()

userRouter.get("/current", isAuth, getCurrentUser)
userRouter.get("/suggested", isAuth, suggestedUsers)
userRouter.post("/edit-profile", isAuth, upload.single("profileImage"), editProfile)
userRouter.get("/profile/:userName", isAuth, getProfile)
userRouter.get("/follow/:targetUserId", isAuth, follow)
userRouter.get("/search", isAuth, searchUsers)

export default userRouter