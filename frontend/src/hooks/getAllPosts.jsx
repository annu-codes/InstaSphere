import { useEffect } from 'react'
import axios from 'axios'
import { useDispatch, useSelector } from 'react-redux'
import { serverUrl } from '../config'
import { setPostData } from '../redux/postSlice'

function useGetAllPosts() {
  const dispatch = useDispatch()
  const { userData } = useSelector((state) => state.user)

  useEffect(() => {
    if (!userData) return
    const fetchPosts = async () => {
      try {
        const result = await axios.get(`${serverUrl}/api/post/getAll`, {
          withCredentials: true,
        })
        dispatch(setPostData(result.data))
      } catch (error) {
        console.log('GET POSTS ERROR:', error)
      }
    }
    fetchPosts()
  }, [userData, dispatch])
}

export default useGetAllPosts