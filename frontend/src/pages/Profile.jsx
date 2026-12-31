import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import { useDispatch, useSelector } from 'react-redux'
import { FiArrowLeft, FiGrid, FiFilm, FiUser, FiBookmark } from 'react-icons/fi'
import { serverUrl } from '../config'
import { setUserData } from '../redux/userSlice'
import Avatar from '../components/Avatar'

const dummyProfiles = {
  aditya123: { _id: 'dummy1', name: 'Aditya Sahu', userName: 'aditya123', bio: 'Exploring tech & software engineering', profession: 'Student' },
  gopalsahu_: { _id: 'dummy2', name: 'Gopal Sahu', userName: 'gopalsahu_', bio: 'Learning • Building • Sharing', profession: 'Developer' },
}

const tabs = [
  { id: 'posts', icon: FiGrid },
  { id: 'reels', icon: FiFilm },
  { id: 'saved', icon: FiBookmark, ownOnly: true },
  { id: 'tagged', icon: FiUser },
]

function Profile() {
  const { userName } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { userData } = useSelector((state) => state.user)
  const { postData } = useSelector((state) => state.post)
  const { loopData } = useSelector((state) => state.loop)
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('posts')
  const [listModal, setListModal] = useState(null)
  const [activeFolder, setActiveFolder] = useState('All Posts')

  useEffect(() => {
    setProfile(null)
    setError('')
    const fetchProfile = async () => {
      try {
        const result = await axios.get(`${serverUrl}/api/user/profile/${userName}`, {
          withCredentials: true,
        })
        setProfile(result.data)
      } catch (err) {
        if (dummyProfiles[userName]) setProfile(dummyProfiles[userName])
        else setError(err.response?.data?.message || 'Could not load profile')
      }
    }
    fetchProfile()
  }, [userName])

  const isOwn = profile && userData && profile._id === userData._id
  const isFollowing = profile?.followers?.some((f) => (f._id || f) === userData?._id)

  const handleFollow = async () => {
    if (!profile?._id) return
    try {
      const res = await axios.get(`${serverUrl}/api/user/follow/${profile._id}`, {
        withCredentials: true,
      })
      dispatch(setUserData(res.data))
      setProfile((prev) => {
        if (!prev) return prev
        const followers = prev.followers || []
        const exists = followers.some((f) => (f._id || f) === userData?._id)
        return {
          ...prev,
          followers: exists
            ? followers.filter((f) => (f._id || f) !== userData?._id)
            : [...followers, { _id: userData._id, userName: userData.userName, name: userData.name, profileImage: userData.profileImage }],
        }
      })
    } catch (err) {
      console.log(err)
    }
  }
  const btn =
    'flex-1 h-9 rounded-lg bg-neutral-800 text-sm font-semibold cursor-pointer hover:bg-neutral-700'

  return (
    <div className="min-h-screen bg-black text-white pb-10">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-4 p-5">
          <FiArrowLeft className="text-2xl cursor-pointer" onClick={() => navigate('/')} />
          <h1 className="text-lg font-semibold">{userName}</h1>
        </div>

        {error && <p className="text-red-500 text-center mt-10">{error}</p>}

        {profile && (
          <>
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-14 px-6 pt-2">
              <div className="p-1 rounded-full bg-linear-to-tr from-orange-400 via-pink-500 to-purple-600">
                <div className="p-1 bg-black rounded-full">
                  <Avatar src={profile.profileImage} size="w-32 h-32 sm:w-36 sm:h-36" />
                </div>
              </div>

              <div className="flex flex-col gap-3 items-center sm:items-start text-center sm:text-left">
                <h2 className="text-xl font-semibold">{profile.userName}</h2>
                <p className="text-sm text-gray-400">{profile.name}{profile.profession ? ` | ${profile.profession}` : ''}</p>

                <div className="flex gap-6 text-sm">
                  <p><span className="font-bold">{profile.posts?.length || 0}</span> posts</p>
                  <p className="cursor-pointer hover:opacity-80" onClick={() => setListModal('followers')}>
                    <span className="font-bold">{profile.followers?.length || 0}</span> followers
                  </p>
                  <p className="cursor-pointer hover:opacity-80" onClick={() => setListModal('following')}>
                    <span className="font-bold">{profile.following?.length || 0}</span> following
                  </p>
                </div>

                {profile.bio && <p className="text-sm text-gray-200 max-w-sm">{profile.bio}</p>}
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-2 px-6 mt-6">
              {isOwn ? (
                <>
                  <button onClick={() => navigate('/edit-profile')} className={btn}>Edit Profile</button>
                  <button className={btn}>Share Profile</button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleFollow}
                    className={`flex-1 h-9 rounded-lg text-sm font-semibold cursor-pointer ${
                      isFollowing
                        ? 'bg-neutral-800 hover:bg-neutral-700 text-white'
                        : 'bg-blue-500 hover:bg-blue-600 text-white'
                    }`}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/messages/${profile._id}`)}
                    className={btn}
                  >
                    Message
                  </button>
                </>
              )}
            </div>

            {/* Tabs */}
            <div className="flex justify-around mt-8 border-t border-gray-800">
              {tabs.filter((t) => !t.ownOnly || isOwn).map(({ id, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`py-3 text-xl cursor-pointer border-t-2 -mt-px ${
                    tab === id ? 'border-white text-white' : 'border-transparent text-gray-500'
                  }`}
                >
                  <Icon />
                </button>
              ))}
            </div>

            {/* Posts / Saved grid */}
            {(() => {
              if (tab === 'saved') {
                let folders = {}
                try {
                  folders = JSON.parse(localStorage.getItem('loopFolders') || '{}')
                } catch {
                  folders = {}
                }
                const folderNames = ['All Posts', ...Object.keys(folders)]
                const items =
                  activeFolder === 'All Posts'
                    ? (postData || []).filter((p) => userData?.saved?.includes(p._id))
                    : (loopData || [])
                        .filter((l) => (folders[activeFolder] || []).includes(l._id))
                        .map((l) => ({ ...l, mediaType: 'video' }))

                return (
                  <div>
                    <div className="flex gap-2 overflow-x-auto px-4 py-3 border-b border-neutral-900">
                      {folderNames.map((fname) => (
                        <button
                          key={fname}
                          type="button"
                          onClick={() => setActiveFolder(fname)}
                          className={`px-3 py-1 rounded-full text-xs whitespace-nowrap cursor-pointer ${
                            activeFolder === fname
                              ? 'bg-white text-black font-semibold'
                              : 'bg-neutral-900 text-gray-300 hover:bg-neutral-800'
                          }`}
                        >
                          {fname}
                        </button>
                      ))}
                    </div>
                    {items.length ? (
                      <div className="grid grid-cols-3 gap-0.5 mt-0.5">
                        {items.map((p, i) =>
                          p.mediaType === 'video' ? (
                            <video key={p._id || i} src={p.media} className="aspect-4/5 w-full object-cover" />
                          ) : (
                            <img key={p._id || i} src={p.media} alt="" className="aspect-4/5 w-full object-cover" />
                          )
                        )}
                      </div>
                    ) : (
                      <p className="text-center text-gray-500 mt-16">No saved items in {activeFolder}</p>
                    )}
                  </div>
                )
              }

              const items = [...(profile.posts || [])].reverse()
              if (!items.length) {
                return <p className="text-center text-gray-500 mt-16">No posts yet</p>
              }
              return (
                <div className="grid grid-cols-3 gap-0.5">
                  {items.map((p, i) =>
                    p.mediaType === 'video' ? (
                      <video key={p._id || i} src={p.media} className="aspect-4/5 w-full object-cover" />
                    ) : (
                      <img key={p._id || i} src={p.media} alt="" className="aspect-4/5 w-full object-cover" />
                    )
                  )}
                </div>
              )
            })()}
          </>
        )}

        {listModal && profile && (
          <div
            className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
            onClick={() => setListModal(null)}
          >
            <div
              className="w-full max-w-sm bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-800">
                <h3 className="font-semibold capitalize">{listModal}</h3>
                <button
                  onClick={() => setListModal(null)}
                  className="text-gray-400 hover:text-white text-sm cursor-pointer"
                >
                  Close
                </button>
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-neutral-800">
                {(profile[listModal] || []).length ? (
                  profile[listModal].map((u) => (
                    <div
                      key={u._id}
                      onClick={() => {
                        setListModal(null)
                        navigate(`/profile/${u.userName}`)
                      }}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-800/60 cursor-pointer"
                    >
                      <Avatar src={u.profileImage} size="w-10 h-10" />
                      <div>
                        <p className="text-sm font-semibold">{u.userName}</p>
                        <p className="text-xs text-gray-400">{u.name}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-gray-500 py-8 text-sm">No {listModal} yet</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Profile