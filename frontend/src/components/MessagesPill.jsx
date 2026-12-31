import { FiSend } from 'react-icons/fi'

function MessagesPill() {
  return (
    <div className="hidden lg:flex fixed bottom-5 right-5 z-50 items-center gap-3 px-5 h-12 bg-neutral-900 border border-gray-700 rounded-full text-white cursor-pointer hover:bg-neutral-800 shadow-lg">
      <FiSend className="text-xl" />
      <span className="text-sm font-semibold">Messages</span>
    </div>
  )
}

export default MessagesPill