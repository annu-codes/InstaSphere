import { useNavigate } from 'react-router-dom'
import Avatar from './Avatar'

function OtherUser({ user }) {
  const navigate = useNavigate()

  return (
    <div className="flex items-center gap-3 pb-4 border-b border-gray-800">
      <div
        className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer"
        onClick={() => navigate(`/profile/${user.userName}`)}
      >
        <Avatar src={user.profileImage} size="w-11 h-11" />
        <div className="min-w-0">
          <p className="font-semibold text-sm truncate">{user.userName}</p>
          <p className="text-xs text-gray-400 truncate">{user.name}</p>
        </div>
      </div>

      <button className="px-5 h-9 rounded-full bg-white text-black text-sm font-medium cursor-pointer hover:bg-gray-200">
        Follow
      </button>
    </div>
  )
}

export default OtherUser