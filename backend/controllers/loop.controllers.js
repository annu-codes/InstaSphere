import uploadOnCloudinary from "../config/cloudinary.js"
import Loop from "../models/loop.model.js"
import User from "../models/user.model.js"

const authorFields = "name userName profileImage"

export const uploadLoop = async (req, res) => {
  try {
    const { caption } = req.body
    if (!req.file) {
      return res.status(400).json({ message: "video is required" })
    }

    const media = await uploadOnCloudinary(req.file.path)
    if (!media) {
      return res.status(500).json({ message: "media upload failed" })
    }

    const loop = await Loop.create({ caption, media, author: req.userId })

    const user = await User.findById(req.userId)
    user.loops.push(loop._id)
    await user.save()

    const populated = await Loop.findById(loop._id).populate("author", authorFields)
    return res.status(201).json(populated)
  } catch (error) {
    console.log("UPLOAD LOOP ERROR:", error)
    return res.status(500).json({ message: `upload loop error ${error}` })
  }
}

export const getAllLoops = async (req, res) => {
  try {
    const loops = await Loop.find()
      .populate("author", authorFields)
      .populate("comments.author", authorFields)
      .sort({ createdAt: -1 })
    return res.status(200).json(loops)
  } catch (error) {
    console.log("GET LOOPS ERROR:", error)
    return res.status(500).json({ message: `get loops error ${error}` })
  }
}

export const likeLoop = async (req, res) => {
  try {
    const loop = await Loop.findById(req.params.loopId)
    if (!loop) return res.status(404).json({ message: "Loop not found" })

    const uid = req.userId.toString()
    const liked = loop.likes.some((id) => id.toString() === uid)
    if (liked) loop.likes = loop.likes.filter((id) => id.toString() !== uid)
    else loop.likes.push(req.userId)

    await loop.save()
    await loop.populate([
      { path: "author", select: authorFields },
      { path: "comments.author", select: authorFields },
    ])
    return res.status(200).json(loop)
  } catch (error) {
    console.log("LIKE LOOP ERROR:", error)
    return res.status(500).json({ message: `like loop error ${error}` })
  }
}

export const commentLoop = async (req, res) => {
  try {
    const { message } = req.body
    if (!message || !message.trim()) {
      return res.status(400).json({ message: "Comment is empty" })
    }

    const loop = await Loop.findById(req.params.loopId)
    if (!loop) return res.status(404).json({ message: "Loop not found" })

    loop.comments.push({ author: req.userId, message: message.trim() })
    await loop.save()
    await loop.populate([
      { path: "author", select: authorFields },
      { path: "comments.author", select: authorFields },
    ])
    return res.status(200).json(loop)
  } catch (error) {
    console.log("COMMENT LOOP ERROR:", error)
    return res.status(500).json({ message: `comment loop error ${error}` })
  }
}