import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import axios from 'axios'
import { io } from 'socket.io-client'
import { FiArrowLeft, FiSend, FiPhone, FiVideo, FiCamera, FiPhoneOff } from 'react-icons/fi'
import { serverUrl } from '../config'
import Avatar from '../components/Avatar'

function Messages() {
  const { userId } = useParams()
  const navigate = useNavigate()
  const { userData } = useSelector((state) => state.user)
  const [users, setUsers] = useState([])
  const [selectedUser, setSelectedUser] = useState(null)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [onlineUsers, setOnlineUsers] = useState([])

  // Call & Camera states
  const [callState, setCallState] = useState(null) // { type: 'audio'|'video', peerId, incoming?: { offer, caller } }
  const [cameraOpen, setCameraOpen] = useState(false)

  const socketRef = useRef(null)
  const bottomRef = useRef(null)
  const pcRef = useRef(null)
  const localStreamRef = useRef(null)
  const localVideoRef = useRef(null)
  const remoteVideoRef = useRef(null)
  const camVideoRef = useRef(null)
  const camStreamRef = useRef(null)

  const cleanupCall = () => {
    localStreamRef.current?.getTracks().forEach((t) => t.stop())
    localStreamRef.current = null
    pcRef.current?.close()
    pcRef.current = null
    setCallState(null)
  }

  // Connect Socket.io
  useEffect(() => {
    if (!userData?._id) return
    const socket = io(serverUrl, {
      query: { userId: userData._id },
      withCredentials: true,
    })
    socketRef.current = socket

    socket.on('onlineUsers', (list) => setOnlineUsers(list))
    socket.on('newMessage', (msg) => {
      setMessages((prev) => {
        if (prev.some((m) => m._id === msg._id)) return prev
        return [...prev, msg]
      })
    })

    socket.on('incomingCall', ({ from, offer, callType, caller }) => {
      setCallState({ type: callType, peerId: from, incoming: { offer, caller } })
    })

    socket.on('callAccepted', async ({ answer }) => {
      if (pcRef.current && answer) {
        await pcRef.current.setRemoteDescription(new RTCSessionDescription(answer))
      }
    })

    socket.on('iceCandidate', async ({ candidate }) => {
      if (pcRef.current && candidate) {
        await pcRef.current.addIceCandidate(new RTCIceCandidate(candidate)).catch(() => {})
      }
    })

    socket.on('callEnded', () => cleanupCall())

    return () => {
      socket.disconnect()
      socketRef.current = null
      cleanupCall()
    }
  }, [userData?._id])

  // Load conversations list
  useEffect(() => {
    axios
      .get(`${serverUrl}/api/message/conversations`, { withCredentials: true })
      .then((res) => {
        setUsers(res.data)
        if (userId) {
          const found = res.data.find((u) => u._id === userId)
          if (found) setSelectedUser(found)
        }
      })
      .catch((err) => console.log(err))
  }, [userId])

  // Load messages for selected user
  useEffect(() => {
    if (!selectedUser?._id) return
    axios
      .get(`${serverUrl}/api/message/${selectedUser._id}`, { withCredentials: true })
      .then((res) => setMessages(res.data))
      .catch((err) => console.log(err))
  }, [selectedUser?._id])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const createPeer = (peerId) => {
    const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] })
    pc.onicecandidate = (e) => {
      if (e.candidate) {
        socketRef.current?.emit('iceCandidate', { to: peerId, candidate: e.candidate })
      }
    }
    pc.ontrack = (e) => {
      if (remoteVideoRef.current) remoteVideoRef.current.srcObject = e.streams[0]
    }
    pcRef.current = pc
    return pc
  }

  const startCall = async (type) => {
    if (!selectedUser?._id) return
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: type === 'video',
      })
      localStreamRef.current = stream
      setCallState({ type, peerId: selectedUser._id })
      setTimeout(() => {
        if (localVideoRef.current) localVideoRef.current.srcObject = stream
      }, 50)

      const pc = createPeer(selectedUser._id)
      stream.getTracks().forEach((t) => pc.addTrack(t, stream))
      const offer = await pc.createOffer()
      await pc.setLocalDescription(offer)

      socketRef.current?.emit('callUser', {
        to: selectedUser._id,
        offer,
        callType: type,
        caller: { userName: userData?.userName, profileImage: userData?.profileImage },
      })
    } catch (err) {
      console.log('Call error:', err)
    }
  }

  const acceptCall = async () => {
    if (!callState?.incoming) return
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: callState.type === 'video',
      })
      localStreamRef.current = stream
      if (localVideoRef.current) localVideoRef.current.srcObject = stream

      const pc = createPeer(callState.peerId)
      stream.getTracks().forEach((t) => pc.addTrack(t, stream))
      await pc.setRemoteDescription(new RTCSessionDescription(callState.incoming.offer))
      const answer = await pc.createAnswer()
      await pc.setLocalDescription(answer)

      socketRef.current?.emit('answerCall', { to: callState.peerId, answer })
      setCallState((prev) => ({ ...prev, incoming: null }))
    } catch (err) {
      console.log('Accept call error:', err)
    }
  }

  const endCall = () => {
    if (callState?.peerId) {
      socketRef.current?.emit('endCall', { to: callState.peerId })
    }
    cleanupCall()
  }

  const openCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true })
      camStreamRef.current = stream
      setCameraOpen(true)
      setTimeout(() => {
        if (camVideoRef.current) camVideoRef.current.srcObject = stream
      }, 50)
    } catch (err) {
      console.log('Camera error:', err)
    }
  }

  const closeCamera = () => {
    camStreamRef.current?.getTracks().forEach((t) => t.stop())
    camStreamRef.current = null
    setCameraOpen(false)
  }

  const sendTextMessage = async (msgText) => {
    if (!msgText.trim() || !selectedUser?._id) return
    try {
      const res = await axios.post(
        `${serverUrl}/api/message/send/${selectedUser._id}`,
        { text: msgText },
        { withCredentials: true }
      )
      setMessages((prev) => [...prev, res.data])
    } catch (err) {
      console.log(err)
    }
  }

  const handleSend = async (e) => {
    e.preventDefault()
    if (!text.trim()) return
    await sendTextMessage(text)
    setText('')
  }

  return (
    <div className="h-screen bg-black text-white flex">
      {/* Left: Conversations */}
      <div className="w-full sm:w-80 border-r border-neutral-800 flex flex-col">
        <div className="flex items-center gap-3 p-4 border-b border-neutral-800">
          <FiArrowLeft className="text-xl cursor-pointer" onClick={() => navigate('/')} />
          <h1 className="font-semibold text-lg">{userData?.userName || 'Messages'}</h1>
        </div>
        <div className="flex-1 overflow-y-auto divide-y divide-neutral-900">
          {users.map((u) => {
            const isOnline = onlineUsers.includes(u._id)
            const isActive = selectedUser?._id === u._id
            return (
              <div
                key={u._id}
                onClick={() => setSelectedUser(u)}
                className={`flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-neutral-900 ${
                  isActive ? 'bg-neutral-900' : ''
                }`}
              >
                <div className="relative">
                  <Avatar src={u.profileImage} size="w-11 h-11" />
                  {isOnline && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-black rounded-full" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold">{u.userName}</p>
                  <p className="text-xs text-gray-400">{isOnline ? 'Active now' : u.name}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Right: Chat Window */}
      <div className="hidden sm:flex flex-1 flex-col">
        {selectedUser ? (
          <>
            <div className="flex items-center justify-between p-4 border-b border-neutral-800">
              <div className="flex items-center gap-3">
                <Avatar src={selectedUser.profileImage} size="w-9 h-9" />
                <div>
                  <p className="text-sm font-semibold">{selectedUser.userName}</p>
                  <p className="text-xs text-gray-400">
                    {onlineUsers.includes(selectedUser._id) ? 'Active now' : selectedUser.name}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4 text-xl">
                <FiPhone
                  title="Audio Call"
                  onClick={() => startCall('audio')}
                  className="cursor-pointer hover:text-blue-400"
                />
                <FiVideo
                  title="Video Call"
                  onClick={() => startCall('video')}
                  className="cursor-pointer hover:text-blue-400"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2">
              {messages
                .filter(
                  (m) =>
                    (m.sender === userData?._id && m.receiver === selectedUser._id) ||
                    (m.sender === selectedUser._id && m.receiver === userData?._id)
                )
                .map((m, i) => {
                  const isMine = m.sender === userData?._id
                  return (
                    <div
                      key={m._id || i}
                      className={`max-w-xs px-4 py-2 rounded-2xl text-sm ${
                        isMine
                          ? 'self-end bg-blue-600 text-white'
                          : 'self-start bg-neutral-800 text-gray-100'
                      }`}
                    >
                      {m.text}
                    </div>
                  )
                })}
              <div ref={bottomRef} />
            </div>

            <form onSubmit={handleSend} className="p-4 border-t border-neutral-800 flex items-center gap-2">
              <button
                type="button"
                title="Camera"
                onClick={openCamera}
                className="p-2.5 rounded-full bg-neutral-900 border border-neutral-700 hover:bg-neutral-800 cursor-pointer"
              >
                <FiCamera />
              </button>
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Message..."
                className="flex-1 bg-neutral-900 border border-neutral-700 rounded-full px-4 h-10 text-sm outline-none"
              />
              <button
                type="submit"
                className="px-4 h-10 rounded-full bg-blue-600 hover:bg-blue-700 flex items-center justify-center cursor-pointer"
              >
                <FiSend />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
            Select a user to start chatting
          </div>
        )}
      </div>

      {/* Call Modal */}
      {callState && (
        <div className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4">
          <p className="text-sm text-gray-300 mb-3 capitalize">
            {callState.incoming
              ? `Incoming ${callState.type} call from ${callState.incoming.caller?.userName || 'User'}`
              : `${callState.type} call`}
          </p>

          {callState.type === 'video' && (
            <div className="relative w-full max-w-lg aspect-video bg-neutral-900 rounded-2xl overflow-hidden mb-6">
              <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
              <video
                ref={localVideoRef}
                autoPlay
                muted
                playsInline
                className="absolute bottom-3 right-3 w-32 aspect-video rounded-lg object-cover border border-neutral-700"
              />
            </div>
          )}

          <div className="flex gap-4">
            {callState.incoming && (
              <button
                type="button"
                onClick={acceptCall}
                className="px-5 py-2.5 rounded-full bg-green-600 hover:bg-green-700 text-sm font-semibold cursor-pointer"
              >
                Accept
              </button>
            )}
            <button
              type="button"
              onClick={endCall}
              className="px-5 py-2.5 rounded-full bg-red-600 hover:bg-red-700 flex items-center gap-2 text-sm font-semibold cursor-pointer"
            >
              <FiPhoneOff />
              <span>End Call</span>
            </button>
          </div>
        </div>
      )}

      {/* Camera Modal */}
      {cameraOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4">
          <video
            ref={camVideoRef}
            autoPlay
            playsInline
            className="w-full max-w-md rounded-2xl bg-neutral-900 mb-4"
          />
          <div className="flex gap-3">
            <button
              type="button"
              onClick={async () => {
                await sendTextMessage('📷 Sent a photo')
                closeCamera()
              }}
              className="px-5 py-2 rounded-full bg-blue-600 hover:bg-blue-700 text-sm font-semibold cursor-pointer"
            >
              Snap & Send
            </button>
            <button
              type="button"
              onClick={closeCamera}
              className="px-5 py-2 rounded-full bg-neutral-800 hover:bg-neutral-700 text-sm cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Messages
