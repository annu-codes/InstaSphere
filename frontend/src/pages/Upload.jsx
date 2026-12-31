import { useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import axios from 'axios'
import { FiArrowLeft, FiImage } from 'react-icons/fi'
import { ClipLoader } from 'react-spinners'
import { serverUrl } from '../config'

function Upload() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const fileInput = useRef()

  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [mediaType, setMediaType] = useState('image')
  const [caption, setCaption] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [type, setType] = useState(searchParams.get('type') || 'post') // post / loop / story

  const handleFile = (e) => {
    const selected = e.target.files[0]
    if (!selected) return
    setFile(selected)
    setPreview(URL.createObjectURL(selected))
    setMediaType(selected.type.startsWith('video') ? 'video' : 'image')
  }

  const handleTypeChange = (t) => {
    setType(t)
    setError('')
  }

  const handlePost = async () => {
    if (!file) {
      setError('Please select a photo or video')
      return
    }
    if (type === 'loop' && mediaType !== 'video') {
      setError('Please select a video for Loop')
      return
    }
    setError('')
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('media', file)
      formData.append('mediaType', mediaType)
      formData.append('caption', caption)

      const urls = {
        post: `${serverUrl}/api/post/upload`,
        loop: `${serverUrl}/api/loop/upload`,
        story: `${serverUrl}/api/story/upload`,
      }
      await axios.post(urls[type], formData, { withCredentials: true })

      if (type === 'story') window.location.href = '/'
      else navigate(type === 'loop' ? '/loops' : '/')
    } catch (err) {
      setError(err.response?.data?.message || err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center px-4 pb-10">
      <div className="w-full max-w-md flex items-center gap-4 py-5">
        <FiArrowLeft className="text-2xl cursor-pointer" onClick={() => navigate(-1)} />
        <h1 className="text-lg font-semibold capitalize">New {type}</h1>
      </div>

      <div className="w-full max-w-md flex flex-col gap-5">
        <div className="flex gap-2 bg-neutral-900 rounded-xl p-1">
          {['post', 'loop', 'story'].map((t) => (
            <button
              key={t}
              onClick={() => handleTypeChange(t)}
              className={`flex-1 h-10 rounded-lg text-sm font-semibold capitalize cursor-pointer ${
                type === t ? 'bg-white text-black' : 'text-gray-400'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <input type="file" accept="image/*,video/*" hidden ref={fileInput} onChange={handleFile} />

        <div
          onClick={() => fileInput.current.click()}
          className="w-full aspect-square rounded-2xl bg-neutral-900 border border-dashed border-gray-600 flex items-center justify-center cursor-pointer overflow-hidden"
        >
          {preview ? (
            mediaType === 'video' ? (
              <video src={preview} controls className="w-full h-full object-cover" />
            ) : (
              <img src={preview} alt="preview" className="w-full h-full object-cover" />
            )
          ) : (
            <div className="flex flex-col items-center gap-2 text-gray-400">
              <FiImage className="text-5xl" />
              <p className="text-sm">{type === 'loop' ? 'Upload Video' : 'Upload Photo or Video'}</p>
            </div>
          )}
        </div>

        {type !== 'story' && (
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Write a caption..."
            rows={3}
            className="w-full bg-neutral-900 border border-gray-700 rounded-xl p-4 text-sm outline-none focus:border-white resize-none"
          />
        )}

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <button
          onClick={handlePost}
          disabled={loading}
          className="w-full h-12 bg-white text-black rounded-xl font-semibold cursor-pointer hover:bg-gray-200 disabled:opacity-60 flex items-center justify-center"
        >
          {loading ? <ClipLoader size={22} color="black" /> : 'Post'}
        </button>
      </div>
    </div>
  )
}

export default Upload