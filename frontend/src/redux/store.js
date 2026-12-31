import { configureStore } from '@reduxjs/toolkit'
import userReducer from './userSlice'
import postReducer from './postSlice'
import loopReducer from './loopSlice'
import storyReducer from './storySlice'

const store = configureStore({
  reducer: {
    user: userReducer,
    post: postReducer,
    loop: loopReducer,
    story: storyReducer,
  },
})

export default store