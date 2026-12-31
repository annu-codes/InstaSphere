import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useDispatch, useSelector } from 'react-redux'
import { FiArrowLeft, FiHeart, FiMessageCircle, FiVolume2, FiVolumeX, FiSend, FiBookmark, FiChevronUp, FiChevronDown, FiMoreHorizontal, FiLink, FiCheck } from 'react-icons/fi'
import { FaHeart, FaWhatsapp, FaFacebook } from 'react-icons/fa'
import { serverUrl } from '../config'
import { setLoopData } from '../redux/loopSlice'
import Avatar from '../components/Avatar'

function LoopCard({ loop }) {
  const dispatch = useDispatch()
  const { userData } = useSelector((state) => state.user)
  const { loopData } = useSelector((state) => state.loop)
  const videoRef = useRef()
  const [showComments, setShowComments] = useState(false)
  const [muted, setMuted] = useState(true)
  const [shareOpen, setShareOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [saveOpen, setSaveOpen] = useState(false)
  const [folders, setFolders] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('loopFolders') || '{"Favorites":[],"Watch Later":[],"Inspiration":[]}')
    } catch {
      return { Favorites: [], 'Watch Later': [], Inspiration: [] }
    }
  })
  const [newFolder, setNewFolder] = useState('')
  const [moreOpen, setMoreOpen] = useState(false)
  const [autoScroll, setAutoScroll] = useState(false)
  const [speed, setSpeed] = useState(1)

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = speed
    }
  }, [speed])

  const toggleSaveInFolder = (folderName) => {
    setFolders((prev) => {
      const list = prev[folderName] || []
      const exists = list.includes(loop._id)
      const updated = {
        ...prev,
        [folderName]: exists ? list.filter((id) => id !== loop._id) : [...list, loop._id],
      }
      localStorage.setItem('loopFolders', JSON.stringify(updated))
      return updated
    })
  }

  const createFolder = () => {
    const name = newFolder.trim()
    if (!name || folders[name]) return
    const updated = { ...folders, [name]: [loop._id] }
    setFolders(updated)
    localStorage.setItem('loopFolders', JSON.stringify(updated))
    setNewFolder('')
  }
  const [message, setMessage] = useState('')

  const liked = loop.likes?.some((id) => id === userData?._id)

  // Jo video screen par dikhe wahi chale
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {})
        else video.pause()
      },
      { threshold: 0.6 }
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [])

  const replaceLoop = (updated) =>
    dispatch(setLoopData(loopData.map((l) => (l._id === updated._id ? updated : l))))

  const handleLike = async () => {
    try {
      const result = await axios.get(`${serverUrl}/api/loop/like/${loop._id}`, { withCredentials: true })
      replaceLoop(result.data)
    } catch (error) {
      console.log(error)
    }
  }

  const handleComment = async () => {
    if (!message.trim()) return
    try {
      const result = await axios.post(
        `${serverUrl}/api/loop/comment/${loop._id}`,
        { message },
        { withCredentials: true }
      )
      replaceLoop(result.data)
      setMessage('')
    } catch (error) {
      console.log(error)
    }
  }

  const togglePlay = () => {
    const v = videoRef.current
    if (v.paused) v.play()
    else v.pause()
  }

  return (
    <div className="relative h-screen w-full snap-start flex items-center justify-center bg-black px-2">
      <div className="flex items-end gap-4 h-[92vh]">
        {/* 9:16 Video Card */}
        <div className="relative h-full aspect-9/16 max-w-[92vw] rounded-xl overflow-hidden bg-neutral-950">
          <video
            ref={videoRef}
            src={loop.media}
            autoPlay
            muted={muted}
            loop={!autoScroll}
            onEnded={() => {
              if (autoScroll) window.scrollBy({ top: window.innerHeight, behavior: 'smooth' })
            }}
            playsInline
            onClick={togglePlay}
            className="h-full w-full object-cover cursor-pointer"
          />

          {/* Bottom-left: Author + Caption */}
          <div className="absolute left-4 right-14 bottom-5 text-white pointer-events-none">
            <div className="flex items-center gap-2">
              <Avatar src={loop.author?.profileImage} size="w-8 h-8" />
              <p className="font-semibold text-sm">{loop.author?.userName}</p>
            </div>
            {loop.caption && <p className="text-sm mt-1.5 line-clamp-2">{loop.caption}</p>}
          </div>

          {/* Bottom-right inside video: Mute/Unmute */}
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="absolute bottom-4 right-4 bg-black/60 hover:bg-black/80 p-2 rounded-full text-white text-base cursor-pointer"
          >
            {muted ? <FiVolumeX /> : <FiVolume2 />}
          </button>
        </div>

        {/* Outside right: Action buttons */}
        <div className="flex flex-col items-center gap-5 pb-2 text-white text-2xl">
          <div className="flex flex-col items-center cursor-pointer" onClick={handleLike}>
            {liked ? <FaHeart className="text-red-500" /> : <FiHeart />}
            <span className="text-xs mt-1">{loop.likes?.length || 0}</span>
          </div>
          <div className="flex flex-col items-center cursor-pointer" onClick={() => setShowComments(true)}>
            <FiMessageCircle />
            <span className="text-xs mt-1">{loop.comments?.length || 0}</span>
          </div>
          <div className="relative">
            <div
              className="flex flex-col items-center cursor-pointer"
              onClick={() => {
                setShareOpen((s) => !s)
                setSaveOpen(false)
                setMoreOpen(false)
              }}
              title="Share"
            >
              <FiSend />
            </div>
            {shareOpen && (
              <div className="absolute right-10 bottom-0 flex items-center gap-3 bg-neutral-900 border border-neutral-800 rounded-full shadow-xl px-3 py-2 text-lg z-30">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`${loop.caption || 'Watch this reel'} ${window.location.href}`)}`}
                  target="_blank"
                  rel="noreferrer"
                  title="WhatsApp"
                  className="text-green-400 hover:scale-110 transition"
                >
                  <FaWhatsapp />
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`}
                  target="_blank"
                  rel="noreferrer"
                  title="Facebook"
                  className="text-blue-500 hover:scale-110 transition"
                >
                  <FaFacebook />
                </a>
                <button
                  type="button"
                  title="Copy Link"
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href)
                    setCopied(true)
                    setTimeout(() => {
                      setCopied(false)
                      setShareOpen(false)
                    }, 1000)
                  }}
                  className="text-gray-200 hover:scale-110 transition cursor-pointer"
                >
                  {copied ? <FiCheck className="text-green-400" /> : <FiLink />}
                </button>
              </div>
            )}
          </div>

          <div className="relative">
            <div
              className="flex flex-col items-center cursor-pointer"
              onClick={() => {
                setSaveOpen((s) => !s)
                setShareOpen(false)
                setMoreOpen(false)
              }}
              title="Save to folder"
            >
              <FiBookmark />
            </div>
            {saveOpen && (
              <div className="absolute right-10 bottom-0 w-56 bg-neutral-900 border border-neutral-800 rounded-xl shadow-xl p-3 text-xs z-30">
                <p className="font-semibold text-sm mb-2">Save to folder</p>
                <div className="flex flex-col gap-1 max-h-36 overflow-y-auto">
                  {Object.keys(folders).map((fname) => {
                    const isSavedIn = folders[fname]?.includes(loop._id)
                    return (
                      <button
                        key={fname}
                        type="button"
                        onClick={() => toggleSaveInFolder(fname)}
                        className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg cursor-pointer ${
                          isSavedIn ? 'bg-blue-600 text-white' : 'hover:bg-neutral-800 text-gray-200'
                        }`}
                      >
                        <span>{fname}</span>
                        <span>{isSavedIn ? 'Saved' : '+'}</span>
                      </button>
                    )
                  })}
                </div>
                <div className="flex gap-1.5 mt-2 pt-2 border-t border-neutral-800">
                  <input
                    value={newFolder}
                    onChange={(e) => setNewFolder(e.target.value)}
                    placeholder="New folder..."
                    className="flex-1 bg-neutral-800 rounded-lg px-2 py-1 text-xs outline-none"
                  />
                  <button
                    type="button"
                    onClick={createFolder}
                    className="px-2 py-1 bg-blue-600 rounded-lg text-white cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <div
              className="flex flex-col items-center cursor-pointer"
              onClick={() => {
                setMoreOpen((m) => !m)
                setShareOpen(false)
                setSaveOpen(false)
              }}
              title="Options"
            >
              <FiMoreHorizontal />
            </div>
            {moreOpen && (
              <div className="absolute right-10 bottom-0 w-52 bg-neutral-900 border border-neutral-800 rounded-xl shadow-xl p-3 text-xs z-30">
                <button
                  type="button"
                  onClick={() => setAutoScroll((a) => !a)}
                  className="w-full flex items-center justify-between py-1.5 cursor-pointer"
                >
                  <span>Auto Scroll</span>
                  <span className={`px-2 py-0.5 rounded-full ${autoScroll ? 'bg-blue-600' : 'bg-neutral-700'}`}>
                    {autoScroll ? 'ON' : 'OFF'}
                  </span>
                </button>
                <div className="mt-2 pt-2 border-t border-neutral-800">
                  <p className="text-gray-400 mb-1.5">Playback Speed</p>
                  <div className="grid grid-cols-4 gap-1">
                    {[0.5, 1, 1.75, 2].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSpeed(s)}
                        className={`py-1 rounded-lg cursor-pointer ${
                          speed === s ? 'bg-blue-600 text-white' : 'bg-neutral-800 text-gray-300'
                        }`}
                      >
                        {s}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Far right: Up/Down scroll arrows */}
      <div className="hidden md:flex flex-col gap-3 fixed right-6 top-1/2 -translate-y-1/2 z-20">
        <button
          type="button"
          onClick={() => window.scrollBy({ top: -window.innerHeight, behavior: 'smooth' })}
          className="w-10 h-10 rounded-full bg-neutral-900 border border-neutral-800 text-white flex items-center justify-center hover:bg-neutral-800 cursor-pointer"
        >
          <FiChevronUp />
        </button>
        <button
          type="button"
          onClick={() => window.scrollBy({ top: window.innerHeight, behavior: 'smooth' })}
          className="w-10 h-10 rounded-full bg-neutral-900 border border-neutral-800 text-white flex items-center justify-center hover:bg-neutral-800 cursor-pointer"
        >
          <FiChevronDown />
        </button>
      </div>

      {/* Comments sheet */}
      {showComments && (
        <div className="absolute inset-x-0 bottom-0 z-40 flex justify-center">
          <div className="w-full max-w-md bg-neutral-900 text-white rounded-t-3xl p-4 max-h-[60%] flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <p className="font-semibold">Comments</p>
              <button onClick={() => setShowComments(false)} className="text-sm text-gray-400 cursor-pointer">
                Close
              </button>
            </div>
            <div className="flex-1 overflow-y-auto flex flex-col gap-3">
              {loop.comments?.length ? (
                loop.comments.map((c, i) => (
                  <p key={c._id || i} className="text-sm">
                    <span className="font-semibold mr-2">{c.author?.userName}</span>
                    {c.message}
                  </p>
                ))
              ) : (
                <p className="text-sm text-gray-500">No comments yet</p>
              )}
            </div>
            <div className="flex gap-2 mt-3">
              <input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 bg-neutral-800 rounded-full px-4 h-10 text-sm outline-none"
              />
              <button onClick={handleComment} className="text-blue-500 font-semibold text-sm cursor-pointer">
                Post
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Loops() {
  const navigate = useNavigate()
  const { loopData } = useSelector((state) => state.loop)

  return (
    <div className="relative bg-black text-white">
      <FiArrowLeft
        className="fixed top-5 left-5 z-50 text-2xl cursor-pointer"
        onClick={() => navigate('/')}
      />
      <div className="h-screen overflow-y-scroll snap-y snap-mandatory">
        {loopData?.length ? (
          loopData.map((l) => <LoopCard key={l._id} loop={l} />)
        ) : (
          <div className="h-screen flex items-center justify-center text-gray-500">
            No loops yet. Upload one from the + button.
          </div>
        )}
      </div>
    </div>
  )
}

export default Loops