import http from "http"
import { Server } from "socket.io"

const userSocketMap = new Map()
let ioInstance = null

export const getReceiverSocketId = (receiverId) => {
  return userSocketMap.get(receiverId?.toString())
}

export const getIo = () => ioInstance

export const initSocket = (app) => {
  const server = http.createServer(app)
  ioInstance = new Server(server, {
    cors: {
      origin: "http://localhost:5173",
      credentials: true,
    },
  })

  ioInstance.on("connection", (socket) => {
    const userId = socket.handshake.query.userId
    if (userId) {
      userSocketMap.set(userId.toString(), socket.id)
      ioInstance.emit("onlineUsers", Array.from(userSocketMap.keys()))
    }

    socket.on("callUser", ({ to, offer, callType, caller }) => {
      const targetSocket = getReceiverSocketId(to)
      if (targetSocket) {
        ioInstance.to(targetSocket).emit("incomingCall", { from: userId, offer, callType, caller })
      }
    })

    socket.on("answerCall", ({ to, answer }) => {
      const targetSocket = getReceiverSocketId(to)
      if (targetSocket) {
        ioInstance.to(targetSocket).emit("callAccepted", { answer })
      }
    })

    socket.on("iceCandidate", ({ to, candidate }) => {
      const targetSocket = getReceiverSocketId(to)
      if (targetSocket) {
        ioInstance.to(targetSocket).emit("iceCandidate", { candidate })
      }
    })

    socket.on("endCall", ({ to }) => {
      const targetSocket = getReceiverSocketId(to)
      if (targetSocket) {
        ioInstance.to(targetSocket).emit("callEnded")
      }
    })

    socket.on("disconnect", () => {
      if (userId) {
        userSocketMap.delete(userId.toString())
        ioInstance.emit("onlineUsers", Array.from(userSocketMap.keys()))
      }
    })
  })

  return server
}
