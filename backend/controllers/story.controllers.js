import uploadOnCloudinary from "../config/cloudinary.js"
import Story from "../models/story.model.js"
import User from "../models/user.model.js"

const authorFields = "name userName profileImage"

export const uploadStory = async (req, res) => {
  try {
    const { mediaType } = req.body
    if (!req.file) {
      return res.status(400).json({ message: "media is required" })
    }

    const user = await User.findById(req.userId)

    // Purani story hata do (ek user ki ek active story)
    if (user.story) {
      await Story.findByIdAndDelete(user.story)
      user.story = null
    }

    const media = await uploadOnCloudinary(req.file.path)
    if (!media) {
      return res.status(500).json({ message: "media upload failed" })
    }

    const story = await Story.create({
      author: req.userId,
      mediaType: mediaType === "video" ? "video" : "image",
      media,
    })

    user.story = story._id
    await user.save()

    const populated = await Story.findById(story._id).populate("author", authorFields)
    return res.status(201).json(populated)
  } catch (error) {
    console.log("UPLOAD STORY ERROR:", error)
    return res.status(500).json({ message: `upload story error ${error}` })
  }
}

// Mere followed users + meri khud ki stories
export const getStories = async (req, res) => {
  try {
    const me = await User.findById(req.userId)
    const ids = [...me.following, req.userId]
    const stories = await Story.find({ author: { $in: ids } })
      .populate("author", authorFields)
      .sort({ createdAt: -1 })
    return res.status(200).json(stories)
  } catch (error) {
    console.log("GET STORIES ERROR:", error)
    return res.status(500).json({ message: `get stories error ${error}` })
  }
}

export const viewStory = async (req, res) => {
  try {
    const story = await Story.findById(req.params.storyId)
    if (!story) return res.status(404).json({ message: "Story not found" })

    const uid = req.userId.toString()
    if (!story.viewers.some((id) => id.toString() === uid)) {
      story.viewers.push(req.userId)
      await story.save()
    }
    return res.status(200).json(story)
  } catch (error) {
    console.log("VIEW STORY ERROR:", error)
    return res.status(500).json({ message: `view story error ${error}` })
  }
}