import express from "express"
import isAuth from "../middlewares/isAuth.js"
import { upload } from "../middlewares/multer.js"
import { uploadStory, getStories, viewStory } from "../controllers/story.controllers.js"

const storyRouter = express.Router()

storyRouter.post("/upload", isAuth, upload.single("media"), uploadStory)
storyRouter.get("/getAll", isAuth, getStories)
storyRouter.get("/view/:storyId", isAuth, viewStory)

export default storyRouter