import { useState } from 'react'
import axios from 'axios'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { FaHeart, FaBookmark, FaWhatsapp, FaFacebook } from 'react-icons/fa'
import { FiHeart, FiMessageCircle, FiBookmark, FiPlus, FiSend, FiTrash2, FiLink, FiCheck, FiEdit2 } from 'react-icons/fi'
import { serverUrl } from '../config'
import { setPostData } from '../redux/postSlice'
import { setUserData } from '../redux/userSlice'
import Avatar from './Avatar'

function PostCard({ post }) {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { userData } = useSelector((state) => state.user)
  const { postData } = useSelector((state) => state.post)
  const [showComments, setShowComments] = useState(false)
  const [message, setMessage] = useState('')
  const [heartBurst, setHeartBurst] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editCaption, setEditCaption] = useState(post.caption || '')

  const liked = post.likes?.some((id) => id === userData?._id)
  const isSaved = userData?.saved?.some((id) => id === post._id)

  const replacePost = (updated) =>
    dispatch(setPostData(postData.map((p) => (p._id === updated._id ? updated : p))))

  const handleLike = async () => {
    try {
      const result = await axios.get(`${serverUrl}/api/post/like/${post._id}`, { withCredentials: true })
      replacePost(result.data)
    } catch (error) {
      console.log(error)
    }
  }

  const handleComment = async () => {
    if (!message.trim()) return
    try {
      const result = await axios.post(
        `${serverUrl}/api/post/comment/${post._id}`,
        { message },
        { withCredentials: true }
      )
      replacePost(result.data)
      setMessage('')
    } catch (error) {
      console.log(error)
    }
  }

  const handleSave = async () => {
    try {
      const result = await axios.get(`${serverUrl}/api/post/saved/${post._id}`, { withCredentials: true })
      dispatch(setUserData(result.data))
    } catch (error) {
      console.log(error)
    }
  }

  const handleDoubleTap = () => {
    setHeartBurst(true)
    setTimeout(() => setHeartBurst(false), 700)
    if (!liked) handleLike()
  }

  const handleDelete = async () => {
    try {
      await axios.delete(`${serverUrl}/api/post/${post._id}`, { withCredentials: true })
      dispatch(setPostData(postData.filter((p) => p._id !== post._id)))
    } catch (error) {
      console.log(error)
    }
  }

  const handleEditSave = async () => {
    try {
      const result = await axios.patch(
        `${serverUrl}/api/post/${post._id}`,
        { caption: editCaption },
        { withCredentials: true }
      )
      replacePost(result.data)
      setEditing(false)
    } catch (error) {
      console.log(error)
    }
  }

  return (
    <div className="bg-black text-white border-b border-neutral-800 pb-6">
      <div className="flex items-center justify-between mb-3">
        <div
          onClick={() => post.author?.userName && navigate(`/profile/${post.author.userName}`)}
          className="flex items-center gap-3 cursor-pointer hover:opacity-85"
        >
          <Avatar src={post.author?.profileImage} size="w-10 h-10" />
          <p className="font-semibold text-sm">{post.author?.userName}</p>
        </div>
        {post.author?._id === userData?._id && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              title="Edit caption"
              onClick={() => {
                setEditCaption(post.caption || '')
                setEditing((e) => !e)
              }}
              className="text-gray-400 hover:text-blue-400 cursor-pointer p-1"
            >
              <FiEdit2 />
            </button>
            <button
              type="button"
              title="Delete post"
              onClick={handleDelete}
              className="text-gray-400 hover:text-red-500 cursor-pointer p-1"
            >
              <FiTrash2 />
            </button>
          </div>
        )}
      </div>

      <div className="relative select-none overflow-hidden rounded-sm border border-neutral-800 bg-black" onDoubleClick={handleDoubleTap}>
        {post.mediaType === 'video' ? (
          <video src={post.media} controls className="w-full max-h-[580px] object-cover" />
        ) : (
          <img src={post.media} alt="" className="w-full max-h-[580px] object-cover" />
        )}
        {heartBurst && (
          <FaHeart className="pointer-events-none absolute inset-0 m-auto text-red-500 text-7xl drop-shadow-lg animate-ping" />
        )}
      </div>

      <div className="flex items-center justify-between mt-3 text-xl">
        <div className="flex items-center gap-5">
          <span className="flex items-center gap-1 cursor-pointer" onClick={handleLike}>
            {liked ? <FaHeart className="text-red-500" /> : <FiHeart />}
            <span className="text-sm">{post.likes?.length || 0}</span>
          </span>
          <span className="flex items-center gap-1 cursor-pointer" onClick={() => setShowComments(!showComments)}>
            <FiMessageCircle />
            <span className="text-sm">{post.comments?.length || 0}</span>
          </span>
          <div className="relative">
            <FiSend className="cursor-pointer" onClick={() => setShareOpen((prev) => !prev)} />
            {shareOpen && (
              <div className="absolute left-0 top-7 flex items-center gap-3 bg-neutral-900 border border-neutral-800 rounded-full shadow-lg px-3 py-2 text-lg z-30">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`${post.caption || 'Check this post'} ${window.location.origin}/profile/${post.author?.userName}`)}`}
                  target="_blank"
                  rel="noreferrer"
                  title="WhatsApp"
                  className="text-green-400 hover:scale-110 transition"
                >
                  <FaWhatsapp />
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`${window.location.origin}/profile/${post.author?.userName}`)}`}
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
                    navigator.clipboard.writeText(`${window.location.origin}/profile/${post.author?.userName}`)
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
        </div>
        <span className="cursor-pointer" onClick={handleSave}>
          {isSaved ? <FaBookmark /> : <FiBookmark />}
        </span>
      </div>

      {editing ? (
        <div className="flex gap-2 mt-2">
          <input
            value={editCaption}
            onChange={(e) => setEditCaption(e.target.value)}
            placeholder="Write a caption..."
            className="flex-1 bg-neutral-900 border border-neutral-800 rounded-lg px-3 h-8 text-sm text-white outline-none"
          />
          <button
            type="button"
            onClick={handleEditSave}
            className="text-blue-500 font-semibold text-sm cursor-pointer"
          >
            Save
          </button>
        </div>
      ) : (
        post.caption && (
          <p className="mt-2 text-sm">
            <span className="font-semibold mr-2">{post.author?.userName}</span>
            {post.caption}
          </p>
        )
      )}

      {showComments && (
        <div className="mt-3 border-t border-neutral-800 pt-3">
          <div className="flex flex-col gap-2 max-h-40 overflow-y-auto">
            {post.comments?.map((c, i) => (
              <p key={c._id || i} className="text-sm">
                <span className="font-semibold mr-2">{c.author?.userName}</span>
                <span className="text-gray-300">{c.message}</span>
              </p>
            ))}
          </div>
          <div className="flex gap-2 mt-3">
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Add a comment..."
              className="flex-1 bg-neutral-900 border border-neutral-800 rounded-full px-4 h-9 text-sm text-white outline-none"
            />
            <button onClick={handleComment} className="text-blue-500 font-semibold text-sm cursor-pointer">
              Post
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function Feed() {
  const navigate = useNavigate()
  const { postData } = useSelector((state) => state.post)
  const { userData } = useSelector((state) => state.user)
  const { storyData } = useSelector((state) => state.story)

  const myStory = storyData?.find((s) => s.author?._id === userData?._id)
  const otherStories = storyData?.filter((s) => s.author?._id !== userData?._id) || []

  return (
    <div className="w-full lg:w-[50%] min-h-screen bg-black">
      <div className="flex gap-4 overflow-x-auto px-4 py-4">
        {/* Meri story */}
        <div className="flex flex-col items-center gap-1 shrink-0">
          <div className="relative">
            <div
              onClick={() =>
                myStory ? navigate(`/story/${userData.userName}`) : navigate('/upload?type=story')
              }
              className={`p-0.75 rounded-full cursor-pointer ${
                myStory ? 'bg-linear-to-tr from-blue-500 to-indigo-800' : 'bg-transparent'
              }`}
            >
              <div className="p-0.5 bg-black rounded-full">
                <Avatar src={userData?.profileImage} size="w-16 h-16" />
              </div>
            </div>
            <span
              onClick={() => navigate('/upload?type=story')}
              className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-blue-500 border-2 border-black text-white flex items-center justify-center cursor-pointer"
            >
              <FiPlus className="text-xs" />
            </span>
          </div>
          <p className="text-xs text-white">Your Story</p>
        </div>

        {/* Dusron ki stories */}
        {otherStories.map((s) => (
          <div
            key={s._id}
            onClick={() => navigate(`/story/${s.author.userName}`)}
            className="flex flex-col items-center gap-1 shrink-0 cursor-pointer"
          >
            <div className="p-0.75 rounded-full bg-linear-to-tr from-blue-500 to-indigo-800">
              <div className="p-0.5 bg-black rounded-full">
                <Avatar src={s.author?.profileImage} size="w-16 h-16" />
              </div>
            </div>
            <p className="text-xs text-white max-w-17 truncate">{s.author?.userName}</p>
          </div>
        ))}
      </div>

      <div className="bg-black max-w-[470px] mx-auto w-full min-h-screen px-2 pt-4 pb-24 flex flex-col gap-6">
        {postData?.length ? (
          postData.map((p) => <PostCard key={p._id} post={p} />)
        ) : (
          <p className="text-center text-gray-500 mt-10">No posts yet. Upload one with the + button.</p>
        )}
      </div>
    </div>
  )
}

export default Feed