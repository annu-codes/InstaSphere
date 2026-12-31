import Notification from "../models/notification.model.js"
import { getIo, getReceiverSocketId } from "../socket.js"

export const createNotification = async ({ recipient, sender, type, post }) => {
  try {
    if (!recipient || !sender || recipient.toString() === sender.toString()) return
    const notification = await Notification.create({ recipient, sender, type, post })
    const populated = await notification.populate([
      { path: "sender", select: "name userName profileImage" },
      { path: "post", select: "media mediaType" },
    ])

    const receiverSocketId = getReceiverSocketId(recipient)
    const io = getIo()
    if (receiverSocketId && io) {
      io.to(receiverSocketId).emit("newNotification", populated)
    }
  } catch (error) {
    console.log("CREATE NOTIFICATION ERROR:", error)
  }
}

export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ recipient: req.userId })
      .sort({ createdAt: -1 })
      .limit(30)
      .populate("sender", "name userName profileImage")
      .populate("post", "media mediaType")

    return res.status(200).json(notifications)
  } catch (error) {
    console.log("GET NOTIFICATIONS ERROR:", error)
    return res.status(500).json({ message: `get notifications error ${error}` })
  }
}

export const markAllRead = async (req, res) => {
  try {
    await Notification.updateMany({ recipient: req.userId, read: false }, { read: true })
    return res.status(200).json({ message: "Marked all as read" })
  } catch (error) {
    console.log("MARK READ ERROR:", error)
    return res.status(500).json({ message: `mark read error ${error}` })
  }
}
