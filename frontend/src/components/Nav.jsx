import {
  FiHome,
  FiSearch,
  FiPlusSquare,
  FiFilm,
  FiHeart,
  FiSend,
  FiMenu,
  FiSettings,
  FiBookmark,
  FiLogOut,
  FiMoon,
  FiSun,
} from 'react-icons/fi'
import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import axios from 'axios'
import { serverUrl } from '../config'
import { setUserData } from '../redux/userSlice'
import Avatar from './Avatar'

function Nav() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { pathname } = useLocation()
  const { userData } = useSelector((state) => state.user)
  const [moreOpen, setMoreOpen] = useState(false)
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') !== 'light')

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
    document.documentElement.style.colorScheme = darkMode ? 'dark' : 'light'
    localStorage.setItem('theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  const handleLogout = async () => {
    await axios.get(`${serverUrl}/api/auth/signout`, { withCredentials: true }).catch(() => {})
    dispatch(setUserData(null))
    setMoreOpen(false)
    navigate('/signin')
  }

  const btn = (active) =>
    `w-full flex items-center gap-4 px-3 py-2.5 text-base cursor-pointer rounded-xl transition ${
      active ? 'text-white font-semibold' : 'text-gray-300 hover:text-white hover:bg-neutral-900'
    }`

  const navItems = [
    { path: '/', icon: FiHome, label: 'Home' },
    { path: '/loops', icon: FiFilm, label: 'Reels' },
    { path: '/messages', icon: FiSend, label: 'Messages', matchPrefix: true },
    { path: '/explore', icon: FiSearch, label: 'Explore' },
    { path: '/notifications', icon: FiHeart, label: 'Notifications' },
    { path: '/upload', icon: FiPlusSquare, label: 'Create' },
  ]

  return (
    <>
      {/* Desktop: Left Vertical Sidebar (matching reference with icon + label) */}
      <aside className="hidden md:flex fixed left-0 top-0 h-screen md:w-20 lg:w-56 bg-black border-r border-neutral-800 flex-col justify-between px-3 py-6 z-50">
        <button
          type="button"
          title="InstaSphere"
          className="flex items-center gap-2.5 px-3 py-2 cursor-pointer hover:opacity-90 transition"
          onClick={() => navigate('/')}
        >
          <img
            src="/icon.png"
            alt="InstaSphere"
            className="w-8 h-8 object-contain rounded-xl ring-1 ring-pink-500/40 shrink-0"
          />
          <span className="hidden lg:inline text-xl font-extrabold italic tracking-wide bg-linear-to-r from-orange-400 via-pink-500 to-purple-500 bg-clip-text text-transparent">
            InstaSphere
          </span>
        </button>

        <div className="flex flex-col gap-2">
          {navItems.map(({ path, icon: Icon, label, matchPrefix }) => {
            const active = matchPrefix ? pathname.startsWith(path) : pathname === path
            return (
              <button
                key={path}
                type="button"
                title={label}
                className={btn(active)}
                onClick={() => navigate(path)}
              >
                <Icon className="text-2xl shrink-0" />
                <span className="hidden lg:inline text-sm">{label}</span>
              </button>
            )
          })}

          <button
            type="button"
            title="Profile"
            className={btn(pathname.startsWith('/profile'))}
            onClick={() => userData && navigate(`/profile/${userData.userName}`)}
          >
            <Avatar src={userData?.profileImage} size="w-7 h-7" />
            <span className="hidden lg:inline text-sm">Profile</span>
          </button>
        </div>

        <div className="relative">
          <button
            type="button"
            title="More"
            className={btn(moreOpen)}
            onClick={() => setMoreOpen((prev) => !prev)}
          >
            <FiMenu className="text-2xl shrink-0" />
            <span className="hidden lg:inline text-sm">More</span>
          </button>

          {moreOpen && (
            <div className="absolute bottom-14 left-0 w-60 bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl py-2 text-sm text-white z-50">
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false)
                  navigate('/edit-profile')
                }}
                className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-neutral-800 cursor-pointer"
              >
                <FiSettings className="text-lg" />
                <span>Settings</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false)
                  if (userData) navigate(`/profile/${userData.userName}`)
                }}
                className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-neutral-800 cursor-pointer"
              >
                <FiBookmark className="text-lg" />
                <span>Saved</span>
              </button>
              <button
                type="button"
                onClick={() => setDarkMode((prev) => !prev)}
                className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-neutral-800 cursor-pointer"
              >
                <span className="flex items-center gap-3">
                  {darkMode ? <FiMoon className="text-lg" /> : <FiSun className="text-lg" />}
                  <span>Dark mode</span>
                </span>
                <span
                  className={`w-9 h-5 rounded-full p-0.5 transition ${
                    darkMode ? 'bg-blue-600' : 'bg-neutral-600'
                  }`}
                >
                  <span
                    className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                      darkMode ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </span>
              </button>
              <div className="my-1 border-t border-neutral-800" />
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-neutral-800 text-red-400 cursor-pointer"
              >
                <FiLogOut className="text-lg" />
                <span>Log out</span>
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile: Bottom Bar */}
      <div className="flex md:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md h-14 bg-black rounded-full items-center justify-around shadow-[0_10px_40px_rgba(0,0,0,0.6)] border border-gray-800">
        {navItems.map(({ path, icon: Icon, label, matchPrefix }) => {
          const active = matchPrefix ? pathname.startsWith(path) : pathname === path
          return (
            <button
              key={path}
              type="button"
              title={label}
              className={btn(active)}
              onClick={() => navigate(path)}
            >
              <Icon />
            </button>
          )
        })}
        <button
          type="button"
          title="Profile"
          onClick={() => userData && navigate(`/profile/${userData.userName}`)}
        >
          <Avatar src={userData?.profileImage} size="w-8 h-8" />
        </button>
      </div>
    </>
  )
}

export default Nav
