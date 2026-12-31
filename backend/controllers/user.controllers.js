import User from "../models/user.model.js"
import { createNotification } from "./notification.controllers.js"
import uploadOnCloudinary from "../config/cloudinary.js"

export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password")
    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }
    return res.status(200).json(user)
  } catch (error) {
    console.log("CURRENT USER ERROR:", error)
    return res.status(500).json({ message: `get current user error ${error}` })
  }
}

export const suggestedUsers = async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.userId } })
      .select("-password")
      .limit(5)
    return res.status(200).json(users)
  } catch (error) {
    console.log("SUGGESTED USERS ERROR:", error)
    return res.status(500).json({ message: `suggested users error ${error}` })
  }
}

export const editProfile = async (req, res) => {
  try {
    const { name, userName, bio, profession, gender } = req.body

    const user = await User.findById(req.userId).select("-password")
    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }

    if (userName && userName !== user.userName) {
      const sameUserName = await User.findOne({ userName })
      if (sameUserName && sameUserName._id.toString() !== req.userId.toString()) {
        return res.status(400).json({ message: "Username already exists" })
      }
    }

    if (req.file) {
      const imageUrl = await uploadOnCloudinary(req.file.path)
      if (imageUrl) user.profileImage = imageUrl
    }

    if (name !== undefined) user.name = name
    if (userName) user.userName = userName.trim()
    if (bio !== undefined) user.bio = bio
    if (profession !== undefined) user.profession = profession
    if (gender !== undefined) user.gender = gender

    await user.save()
    return res.status(200).json(user)
  } catch (error) {
    console.log("EDIT PROFILE ERROR:", error)
    return res.status(500).json({ message: `edit profile error ${error}` })
  }
}

export const getProfile = async (req, res) => {
  try {
    const userName = req.params.userName
    const user = await User.findOne({ userName })
      .select("-password")
      .populate("posts")
      .populate("followers", "name userName profileImage")
      .populate("following", "name userName profileImage")
    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }
    return res.status(200).json(user)
  } catch (error) {
    console.log("GET PROFILE ERROR:", error)
    return res.status(500).json({ message: `get profile error ${error}` })
  }
}

export const follow = async (req, res) => {
  try {
    const targetId = req.params.targetUserId
    const currentId = req.userId

    if (targetId === currentId.toString()) {
      return res.status(400).json({ message: "You can't follow yourself" })
    }

    const targetUser = await User.findById(targetId)
    const currentUser = await User.findById(currentId)
    if (!targetUser || !currentUser) {
      return res.status(404).json({ message: "User not found" })
    }

    const isFollowing = currentUser.following.some(
      (id) => id.toString() === targetId
    )

    if (isFollowing) {
      currentUser.following = currentUser.following.filter(
        (id) => id.toString() !== targetId
      )
      targetUser.followers = targetUser.followers.filter(
        (id) => id.toString() !== currentId.toString()
      )
    } else {
      currentUser.following.push(targetId)
      targetUser.followers.push(currentId)
      await createNotification({
        recipient: targetId,
        sender: currentId,
        type: "follow",
      })
    }

    await currentUser.save()
    await targetUser.save()

    const updated = await User.findById(currentId).select("-password")
    return res.status(200).json(updated)
  } catch (error) {
    console.log("FOLLOW ERROR:", error)
    return res.status(500).json({ message: `follow error ${error}` })
  }
}

export const searchUsers = async (req, res) => {
  try {
    const text = String(req.query.q || "").trim()
    if (!text) return res.status(200).json([])

    // escape special characters so they are searched as normal text
    const q = text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

    const users = await User.find({
      _id: { $ne: req.userId },
      $or: [
        { userName: { $regex: q, $options: "i" } },
        { name: { $regex: q, $options: "i" } },
      ],
    })
      .select("-password")
      .limit(20)

    return res.status(200).json(users)
  } catch (error) {
    console.log("SEARCH ERROR:", error)
    return res.status(500).json({ message: `search error ${error}` })
  }
}


























































