import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useDispatch, useSelector } from 'react-redux'
import { FiArrowLeft } from 'react-icons/fi'
import { ClipLoader } from 'react-spinners'
import { serverUrl } from '../config'
import { setUserData } from '../redux/userSlice'
import Avatar from '../components/Avatar'

import CropModal from '../components/CropModal'


function EditProfile() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { userData } = useSelector((state) => state.user)
  const imageInput = useRef()

  const [frontendImage, setFrontendImage] = useState(userData?.profileImage || '')
  const [backendImage, setBackendImage] = useState(null)
  const [cropSrc, setCropSrc] = useState(null)
  const [name, setName] = useState(userData?.name || '')
  const [userName, setUserName] = useState(userData?.userName || '')
  const [bio, setBio] = useState(userData?.bio || '')
  const [profession, setProfession] = useState(userData?.profession || '')
  const [gender, setGender] = useState(userData?.gender || '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleImage = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setCropSrc(URL.createObjectURL(file)) // pehle crop modal kholo
    e.target.value = '' // same photo dobara chunne par bhi chale
  }

  const handleCropDone = (croppedFile) => {
    setBackendImage(croppedFile)
    setFrontendImage(URL.createObjectURL(croppedFile))
    setCropSrc(null)
  }

  const handleCropCancel = () => setCropSrc(null)

  const handleSave = async () => {
    setError('')
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('name', name)
      formData.append('userName', userName)
      formData.append('bio', bio)
      formData.append('profession', profession)
      formData.append('gender', gender)
      if (backendImage) formData.append('profileImage', backendImage)

      const result = await axios.post(`${serverUrl}/api/user/edit-profile`, formData, {
        withCredentials: true,
      })
      dispatch(setUserData(result.data))
      navigate(`/profile/${result.data.userName}`)
    } catch (err) {
      setError(err.response?.data?.message || err.message)
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    'w-full h-12 bg-neutral-900 border border-gray-700 rounded-xl px-4 text-sm outline-none focus:border-white'

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center px-4 pb-10">
      <div className="w-full max-w-md flex items-center gap-4 py-5">
        <FiArrowLeft className="text-2xl cursor-pointer" onClick={() => navigate(-1)} />
        <h1 className="text-lg font-semibold">Edit Profile</h1>
      </div>

      <div className="w-full max-w-md flex flex-col items-center gap-5">
        <div className="cursor-pointer" onClick={() => imageInput.current.click()}>
          <Avatar src={frontendImage} size="w-28 h-28" />
        </div>
        <input type="file" accept="image/*" hidden ref={imageInput} onChange={handleImage} />
        <button
          onClick={() => imageInput.current.click()}
          className="text-sm text-blue-500 font-semibold cursor-pointer"
        >
          Change your photo
        </button>

        <input className={inputClass} placeholder="Enter your name" value={name} onChange={(e) => setName(e.target.value)} />
        <input className={inputClass} placeholder="Enter username" value={userName} onChange={(e) => setUserName(e.target.value)} />
        <input className={inputClass} placeholder="Bio" value={bio} onChange={(e) => setBio(e.target.value)} />
        <input className={inputClass} placeholder="Profession" value={profession} onChange={(e) => setProfession(e.target.value)} />

        <select className={inputClass} value={gender} onChange={(e) => setGender(e.target.value)}>
          <option value="">Select gender</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <button
          onClick={handleSave}
          disabled={loading}
          className="w-full h-12 bg-white text-black rounded-xl font-semibold cursor-pointer hover:bg-gray-200 disabled:opacity-60 flex items-center justify-center"
        >
          {loading ? <ClipLoader size={22} color="black" /> : 'Save Profile'}
        </button>
      </div>

      {cropSrc && (
        <CropModal image={cropSrc} onCancel={handleCropCancel} onDone={handleCropDone} />
      )}
    </div>
  )
}

export default EditProfile