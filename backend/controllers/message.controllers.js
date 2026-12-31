import Message from "../models/message.model.js"
import User from "../models/user.model.js"
import { getIo, getReceiverSocketId } from "../socket.js"

export const sendMessage = async (req, res) => {
  try {
    const sender = req.userId
    const { receiverId } = req.params
    const { text } = req.body

    if (!text?.trim()) {
      return res.status(400).json({ message: "Message text is required" })
    }

    const message = await Message.create({
      sender,
      receiver: receiverId,
      text: text.trim(),
    })

    const receiverSocketId = getReceiverSocketId(receiverId)
    const io = getIo()
    if (receiverSocketId && io) {
      io.to(receiverSocketId).emit("newMessage", message)
    }

    return res.status(201).json(message)
  } catch (error) {
    console.log("SEND MESSAGE ERROR:", error)
    return res.status(500).json({ message: `send message error ${error}` })
  }
}

export const getMessages = async (req, res) => {
  try {
    const userId = req.userId
    const { otherUserId } = req.params

    const messages = await Message.find({
      $or: [
        { sender: userId, receiver: otherUserId },
        { sender: otherUserId, receiver: userId },
      ],
    }).sort({ createdAt: 1 })

    return res.status(200).json(messages)
  } catch (error) {
    console.log("GET MESSAGES ERROR:", error)
    return res.status(500).json({ message: `get messages error ${error}` })
  }
}

export const getConversations = async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.userId } })
      .select("name userName profileImage")
      .limit(30)
    return res.status(200).json(users)
  } catch (error) {
    console.log("GET CONVERSATIONS ERROR:", error)
    return res.status(500).json({ message: `get conversations error ${error}` })
  }
}
