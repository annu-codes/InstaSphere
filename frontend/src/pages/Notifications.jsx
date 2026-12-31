import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import axios from 'axios'
import { io } from 'socket.io-client'
import { FiArrowLeft } from 'react-icons/fi'
import { serverUrl } from '../config'
import Avatar from '../components/Avatar'

const typeText = {
  like: 'liked your post.',
  comment: 'commented on your post.',
  follow: 'started following you.',
}

function Notifications() {
  const navigate = useNavigate()
  const { userData } = useSelector((state) => state.user)
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    axios
      .get(`${serverUrl}/api/notification`, { withCredentials: true })
      .then((res) => setNotifications(res.data))
      .catch((err) => console.log(err))

    axios
      .patch(`${serverUrl}/api/notification/read`, {}, { withCredentials: true })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!userData?._id) return
    const socket = io(serverUrl, {
      query: { userId: userData._id },
      withCredentials: true,
    })
    socket.on('newNotification', (notif) => {
      setNotifications((prev) => [notif, ...prev])
    })
    return () => socket.disconnect()
  }, [userData?._id])

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-xl mx-auto">
        <div className="flex items-center gap-4 p-4 border-b border-neutral-800">
          <FiArrowLeft className="text-2xl cursor-pointer" onClick={() => navigate('/')} />
          <h1 className="text-lg font-semibold">Notifications</h1>
        </div>

        <div className="divide-y divide-neutral-900">
          {notifications.length ? (
            notifications.map((n) => (
              <div
                key={n._id}
                onClick={() => navigate(`/profile/${n.sender?.userName}`)}
                className={`flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-neutral-900 ${
                  !n.read ? 'bg-neutral-900/50' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <Avatar src={n.sender?.profileImage} size="w-10 h-10" />
                  <p className="text-sm">
                    <span className="font-semibold mr-1">{n.sender?.userName}</span>
                    <span className="text-gray-300">{typeText[n.type]}</span>
                  </p>
                </div>
                {n.post?.media && (
                  n.post.mediaType === 'video' ? (
                    <video src={n.post.media} className="w-11 h-11 rounded object-cover" />
                  ) : (
                    <img src={n.post.media} alt="" className="w-11 h-11 rounded object-cover" />
                  )
                )}
              </div>
            ))
          ) : (
            <p className="text-center text-gray-500 mt-16 text-sm">No notifications yet</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default Notifications
