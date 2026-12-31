import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import { useSelector } from 'react-redux'
import { FiX } from 'react-icons/fi'
import { serverUrl } from '../config'
import Avatar from '../components/Avatar'

function StoryView() {
  const { userName } = useParams()
  const navigate = useNavigate()
  const { storyData } = useSelector((state) => state.story)
  const { userData } = useSelector((state) => state.user)
  const [progress, setProgress] = useState(0)
  const [showViewers, setShowViewers] = useState(false)
  const videoRef = useRef()

  const story = storyData?.find((s) => s.author?.userName === userName)
  const isOwn = story && userData && story.author._id === userData._id

  // Viewer count (dusre ki story dekhne par)
  useEffect(() => {
    if (!story || isOwn) return
    axios
      .get(`${serverUrl}/api/story/view/${story._id}`, { withCredentials: true })
      .catch(() => {})
  }, [story?._id])

  // Photo: 5 second progress, phir band
  useEffect(() => {
    if (!story || story.mediaType === 'video') return
    setProgress(0)
    const start = Date.now()
    const id = setInterval(() => {
      const p = ((Date.now() - start) / 5000) * 100
      if (p >= 100) {
        clearInterval(id)
        navigate('/')
      } else setProgress(p)
    }, 50)
    return () => clearInterval(id)
  }, [story?._id])

  const handleTimeUpdate = () => {
    const v = videoRef.current
    if (v && v.duration) setProgress((v.currentTime / v.duration) * 100)
  }

  if (!story) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center gap-4">
        <p className="text-gray-400">Story not found</p>
        <button onClick={() => navigate('/')} className="px-6 h-10 rounded-full bg-white text-black font-semibold cursor-pointer">
          Back
        </button>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black z-100 flex justify-center">
      <div className="relative w-full max-w-md h-full">
        {/* Progress bar */}
        <div className="absolute top-3 inset-x-3 h-1 bg-white/30 rounded-full z-10">
          <div className="h-full bg-white rounded-full" style={{ width: `${progress}%` }} />
        </div>

        {/* Header */}
        <div className="absolute top-6 inset-x-3 z-10 flex items-center justify-between text-white">
          <div className="flex items-center gap-2">
            <Avatar src={story.author?.profileImage} size="w-9 h-9" />
            <p className="font-semibold text-sm">{story.author?.userName}</p>
          </div>
          <FiX className="text-2xl cursor-pointer" onClick={() => navigate('/')} />
        </div>

        {story.mediaType === 'video' ? (
          <video
            ref={videoRef}
            src={story.media}
            autoPlay
            playsInline
            onTimeUpdate={handleTimeUpdate}
            onEnded={() => navigate('/')}
            className="w-full h-full object-contain"
          />
        ) : (
          <img src={story.media} alt="" className="w-full h-full object-contain" />
        )}

        {isOwn && (
          <>
            <button
              type="button"
              onClick={() => setShowViewers(true)}
              className="absolute bottom-6 left-4 text-white text-sm z-10 bg-black/50 px-3 py-1.5 rounded-full cursor-pointer hover:bg-black/70"
            >
              {story.viewers?.length || 0} views
            </button>

            {showViewers && (
              <div
                className="fixed inset-0 z-50 bg-black/75 flex items-end sm:items-center justify-center p-4"
                onClick={() => setShowViewers(false)}
              >
                <div
                  className="w-full max-w-sm bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden text-white"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-800">
                    <h3 className="font-semibold text-sm">Viewers ({story.viewers?.length || 0})</h3>
                    <button
                      type="button"
                      onClick={() => setShowViewers(false)}
                      className="text-xs text-gray-400 hover:text-white cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-neutral-800">
                    {story.viewers?.length ? (
                      story.viewers.map((v, i) => (
                        <div
                          key={v?._id || v || i}
                          onClick={() => {
                            if (v?.userName) {
                              setShowViewers(false)
                              navigate(`/profile/${v.userName}`)
                            }
                          }}
                          className="flex items-center gap-3 px-4 py-2.5 hover:bg-neutral-800/60 cursor-pointer"
                        >
                          <Avatar src={v?.profileImage} size="w-9 h-9" />
                          <p className="text-sm font-medium">{v?.userName || 'Viewer'}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-center text-gray-500 py-6 text-sm">No views yet</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default StoryView