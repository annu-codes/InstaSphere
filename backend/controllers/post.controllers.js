import uploadOnCloudinary from "../config/cloudinary.js"
import Post from "../models/post.model.js"
import { createNotification } from "./notification.controllers.js"
import User from "../models/user.model.js"

export const uploadPost = async (req, res) => {
  try {
    const { caption, mediaType } = req.body

    if (!req.file) {
      return res.status(400).json({ message: "media is required" })
    }

    const media = await uploadOnCloudinary(req.file.path)
    if (!media) {
      return res.status(500).json({ message: "media upload failed" })
    }

    const post = await Post.create({
      caption,
      media,
      mediaType,
      author: req.userId,
    })

    const user = await User.findById(req.userId)
    user.posts.push(post._id)
    await user.save()

    const populatedPost = await Post.findById(post._id).populate(
      "author",
      "name userName profileImage"
    )
    return res.status(201).json(populatedPost)
  } catch (error) {
    console.log("UPLOAD POST ERROR:", error)
    return res.status(500).json({ message: `upload post error ${error}` })
  }
}

export const getAllPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("author", "name userName profileImage")
      .populate("comments.author", "name userName profileImage")
      .sort({ createdAt: -1 })
    return res.status(200).json(posts)
  } catch (error) {
    console.log("GET POSTS ERROR:", error)
    return res.status(500).json({ message: `get posts error ${error}` })
  }
}

export const like = async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId)
    if (!post) {
      return res.status(404).json({ message: "Post not found" })
    }

    const alreadyLiked = post.likes.some(
      (id) => id.toString() === req.userId.toString()
    )

    if (alreadyLiked) {
      post.likes = post.likes.filter(
        (id) => id.toString() !== req.userId.toString()
      )
    } else {
      post.likes.push(req.userId)
      await createNotification({
        recipient: post.author,
        sender: req.userId,
        type: "like",
        post: post._id,
      })
    }

    await post.save()
    await post.populate("author", "name userName profileImage")
    return res.status(200).json(post)
  } catch (error) {
    console.log("LIKE ERROR:", error)
    return res.status(500).json({ message: `like error ${error}` })
  }
}

export const comment = async (req, res) => {
  try {
    const { message } = req.body
    if (!message || !message.trim()) {
      return res.status(400).json({ message: "Comment is empty" })
    }

    const post = await Post.findById(req.params.postId)
    if (!post) {
      return res.status(404).json({ message: "Post not found" })
    }

    post.comments.push({ author: req.userId, message: message.trim() })
    await post.save()
    await createNotification({
      recipient: post.author,
      sender: req.userId,
      type: "comment",
      post: post._id,
    })
    await post.populate([
      { path: "author", select: "name userName profileImage" },
      { path: "comments.author", select: "name userName profileImage" },
    ])
    return res.status(200).json(post)
  } catch (error) {
    console.log("COMMENT ERROR:", error)
    return res.status(500).json({ message: `comment error ${error}` })
  }
}

export const saved = async (req, res) => {
  try {
    const user = await User.findById(req.userId)
    const postId = req.params.postId

    const alreadySaved = user.saved.some((id) => id.toString() === postId)

    if (alreadySaved) {
      user.saved = user.saved.filter((id) => id.toString() !== postId)
    } else {
      user.saved.push(postId)
    }

    await user.save()
    const updatedUser = await User.findById(req.userId).select("-password")
    return res.status(200).json(updatedUser)
  } catch (error) {
    console.log("SAVE ERROR:", error)
    return res.status(500).json({ message: `save error ${error}` })
  }
}

export const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId)
    if (!post) {
      return res.status(404).json({ message: "Post not found" })
    }
    if (post.author.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this post" })
    }
    await Post.findByIdAndDelete(req.params.postId)
    return res.status(200).json({ message: "Post deleted", postId: req.params.postId })
  } catch (error) {
    console.log("DELETE POST ERROR:", error)
    return res.status(500).json({ message: `delete post error ${error}` })
  }
}

export const editPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId)
    if (!post) {
      return res.status(404).json({ message: "Post not found" })
    }
    if (post.author.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: "Not authorized to edit this post" })
    }
    post.caption = req.body.caption ?? ""
    await post.save()
    await post.populate([
      { path: "author", select: "name userName profileImage" },
      { path: "comments.author", select: "name userName profileImage" },
    ])
    return res.status(200).json(post)
  } catch (error) {
    console.log("EDIT POST ERROR:", error)
    return res.status(500).json({ message: `edit post error ${error}` })
  }
}