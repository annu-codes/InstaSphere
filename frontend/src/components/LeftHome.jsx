import axios from 'axios'
import { useDispatch, useSelector } from 'react-redux'
import { FiHeart } from 'react-icons/fi'
import { serverUrl } from '../config'
import { setUserData } from '../redux/userSlice'
import Avatar from './Avatar'
import OtherUser from './OtherUser'

const dummyUsers = [
  { _id: 'dummy1', userName: 'aditya123', name: 'Aditya Sahu', profileImage: '' },
  { _id: 'dummy2', userName: 'gopalsahu_', name: 'Gopal Sahu', profileImage: '' },
]

function LeftHome() {
  const dispatch = useDispatch()
  const { userData, suggestedUsers } = useSelector((state) => state.user)

  const listToShow = suggestedUsers && suggestedUsers.length > 0 ? suggestedUsers : dummyUsers

  const handleLogout = async () => {
    try {
      await axios.get(`${serverUrl}/api/auth/signout`, { withCredentials: true })
    } catch (error) {
      console.log(error)
    } finally {
      dispatch(setUserData(null))
    }
  }

  return (
    <div className="hidden lg:flex flex-col w-[25%] h-screen sticky top-0 bg-black border-r border-gray-800 text-white">
      <div className="flex items-center justify-between p-6">
        <h1 className="text-2xl font-extrabold italic tracking-wide">InstaSphere</h1>
        <FiHeart className="text-2xl cursor-pointer" />
      </div>

      <div className="flex items-center gap-3 px-6 pb-5 border-b border-gray-800">
        <Avatar src={userData?.profileImage} size="w-14 h-14" />
        <div className="flex-1 min-w-0">
          <p className="font-semibold truncate">{userData?.userName}</p>
          <p className="text-sm text-gray-400 truncate">{userData?.name}</p>
        </div>
        <button
          onClick={handleLogout}
          className="text-sm font-semibold text-blue-500 cursor-pointer hover:underline"
        >
          Log Out
        </button>
      </div>

      <div className="p-6 overflow-y-auto">
        <h2 className="text-lg mb-5">Suggested Users</h2>
        <div className="flex flex-col gap-4">
          {listToShow.map((u) => (
            <OtherUser key={u._id} user={u} />
          ))}
        </div>
      </div>
    </div>
  )
}

export default LeftHome