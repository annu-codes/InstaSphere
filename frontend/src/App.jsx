import React from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useSelector } from 'react-redux'
import SignUp from './pages/SignUp'
import SignIn from './pages/SignIn'
import ForgotPassword from './pages/ForgotPassword'
import Home from './pages/Home'
import Profile from './pages/Profile'
import EditProfile from './pages/EditProfile'
import Upload from './pages/Upload'
import useGetCurrentUser from './hooks/getCurrentUser'
import useGetSuggestedUsers from './hooks/getSuggestedUsers'
import useGetAllPosts from './hooks/getAllPosts'
import Loops from './pages/Loops'
import useGetAllLoops from './hooks/getAllLoops'

import StoryView from './pages/StoryView'
import Messages from './pages/Messages'
import Notifications from './pages/Notifications'
import Explore from './pages/Explore'
import useGetStories from './hooks/getStories'

function App() {
  useGetCurrentUser()
  useGetSuggestedUsers()
  useGetAllPosts()
  useGetAllLoops()
  useGetStories()
  const { userData } = useSelector((state) => state.user)

  return (
    <Routes>
      <Route path='/signup' element={!userData ? <SignUp /> : <Navigate to='/' />} />
      <Route path='/signin' element={!userData ? <SignIn /> : <Navigate to='/' />} />
      <Route path='/forgot-password' element={!userData ? <ForgotPassword /> : <Navigate to='/' />} />
      <Route path='/' element={userData ? <Home /> : <Navigate to='/signin' />} />
      <Route path='/profile/:userName' element={userData ? <Profile /> : <Navigate to='/signin' />} />
      <Route path='/edit-profile' element={userData ? <EditProfile /> : <Navigate to='/signin' />} />
      <Route path='/upload' element={userData ? <Upload /> : <Navigate to='/signin' />} />
      <Route path='/loops' element={userData ? <Loops /> : <Navigate to='/signin' />} />

<Route path='/story/:userName' element={userData ? <StoryView /> : <Navigate to='/signin' />} />
      <Route path='/messages' element={userData ? <Messages /> : <Navigate to='/signin' />} />
      <Route path='/messages/:userId' element={userData ? <Messages /> : <Navigate to='/signin' />} />
      <Route path='/notifications' element={userData ? <Notifications /> : <Navigate to='/signin' />} />
      <Route path='/explore' element={userData ? <Explore /> : <Navigate to='/signin' />} />
    </Routes>
  )
}

export default App