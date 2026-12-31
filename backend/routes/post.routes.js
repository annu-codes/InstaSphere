import express from "express"
import isAuth from "../middlewares/isAuth.js"
import { upload } from "../middlewares/multer.js"
import { uploadPost, getAllPosts, like, comment, saved, deletePost, editPost } from "../controllers/post.controllers.js"

const postRouter = express.Router()

postRouter.post("/upload", isAuth, upload.single("media"), uploadPost)
postRouter.get("/getAll", isAuth, getAllPosts)
postRouter.get("/like/:postId", isAuth, like)
postRouter.post("/comment/:postId", isAuth, comment)
postRouter.get("/saved/:postId", isAuth, saved)
postRouter.delete("/:postId", isAuth, deletePost)
postRouter.patch("/:postId", isAuth, editPost)

export default postRouter