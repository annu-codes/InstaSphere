import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { FiArrowLeft, FiFilm, FiHeart, FiMessageCircle, FiSearch } from 'react-icons/fi'
import Avatar from '../components/Avatar'

function Explore() {
  const navigate = useNavigate()
  const { postData } = useSelector((state) => state.post)
  const { loopData } = useSelector((state) => state.loop)
  const [selected, setSelected] = useState(null)

  const items = [
    ...(postData || []).map((p) => ({ ...p, kind: 'post' })),
    ...(loopData || []).map((l) => ({ ...l, kind: 'loop', mediaType: 'video' })),
  ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  return (
    <div className="min-h-screen bg-black text-white pb-10">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-3 p-4 border-b border-neutral-800">
          <FiArrowLeft className="text-2xl cursor-pointer" onClick={() => navigate('/')} />
          <div
            onClick={() => navigate('/search')}
            className="flex-1 flex items-center gap-2 bg-neutral-900 border border-neutral-800 rounded-full px-4 h-10 text-sm text-gray-400 cursor-pointer"
          >
            <FiSearch />
            <span>Search users...</span>
          </div>
        </div>

        {items.length ? (
          <div className="grid grid-cols-3 gap-0.5 mt-0.5">
            {items.map((item) => (
              <div
                key={item._id}
                onClick={() => setSelected(item)}
                className="relative aspect-square bg-neutral-900 cursor-pointer group overflow-hidden"
              >
                {item.mediaType === 'video' ? (
                  <>
                    <video src={item.media} className="w-full h-full object-cover" />
                    <FiFilm className="absolute top-2 right-2 text-white drop-shadow text-lg" />
                  </>
                ) : (
                  <img src={item.media} alt="" className="w-full h-full object-cover" />
                )}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-4 text-sm font-semibold">
                  <span className="flex items-center gap-1">
                    <FiHeart /> {item.likes?.length || 0}
                  </span>
                  <span className="flex items-center gap-1">
                    <FiMessageCircle /> {item.comments?.length || 0}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 mt-16 text-sm">Nothing to explore yet</p>
        )}

        {selected && (
          <div
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
            onClick={() => setSelected(null)}
          >
            <div
              className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                onClick={() => {
                  setSelected(null)
                  navigate(`/profile/${selected.author?.userName}`)
                }}
                className="flex items-center gap-3 p-3 border-b border-neutral-800 cursor-pointer"
              >
                <Avatar src={selected.author?.profileImage} size="w-9 h-9" />
                <p className="text-sm font-semibold">{selected.author?.userName}</p>
              </div>
              {selected.mediaType === 'video' ? (
                <video src={selected.media} controls autoPlay className="w-full max-h-96 object-contain bg-black" />
              ) : (
                <img src={selected.media} alt="" className="w-full max-h-96 object-contain bg-black" />
              )}
              {selected.caption && (
                <p className="p-3 text-sm text-gray-200">{selected.caption}</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Explore
