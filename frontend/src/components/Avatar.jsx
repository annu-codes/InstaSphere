import { FiUser } from 'react-icons/fi'

function Avatar({ src, size = 'w-12 h-12' }) {
  return (
    <div
      className={`${size} rounded-full bg-gray-300 flex items-center justify-center overflow-hidden shrink-0 text-gray-500`}
    >
      {src ? (
        <img src={src} alt="" className="w-full h-full object-cover" />
      ) : (
        <FiUser className="w-3/5 h-3/5" />
      )}
    </div>
  )
}

export default Avatar