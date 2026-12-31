import { useEffect } from 'react'
import axios from 'axios'
import { useDispatch, useSelector } from 'react-redux'
import { serverUrl } from '../config'
import { setStoryData } from '../redux/storySlice'

function useGetStories() {
  const dispatch = useDispatch()
  const { userData } = useSelector((state) => state.user)

  useEffect(() => {
    if (!userData) return
    const fetchStories = async () => {
      try {
        const result = await axios.get(`${serverUrl}/api/story/getAll`, {
          withCredentials: true,
        })
        dispatch(setStoryData(result.data))
      } catch (error) {
        console.log('GET STORIES ERROR:', error)
      }
    }
    fetchStories()
  }, [userData, dispatch])
}

export default useGetStories