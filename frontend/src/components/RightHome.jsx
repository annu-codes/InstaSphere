import { FiSearch } from 'react-icons/fi'
import Avatar from './Avatar'

const chats = ['aditya123', 'thegopalsahu_', 'theayushsahu_']

function RightHome() {
  return (
    <div className="hidden lg:flex flex-col w-[25%] h-screen sticky top-0 bg-black border-l border-gray-800 p-6 text-white">
      <h2 className="text-lg mb-4">Messages</h2>

      <div className="flex items-center gap-2 bg-white text-black rounded-full px-4 h-10 mb-6">
        <FiSearch className="text-gray-500" />
        <input
          type="text"
          placeholder="Search user"
          className="flex-1 bg-transparent outline-none text-sm"
        />
      </div>

      <div className="flex flex-col gap-4">
        {chats.map((c) => (
          <div key={c} className="flex items-center gap-3 cursor-pointer hover:bg-neutral-900 rounded-lg p-1">
            <Avatar size="w-11 h-11" />
            <p className="font-semibold text-sm">{c}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default RightHome