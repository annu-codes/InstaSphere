import { useEffect } from 'react'
import axios from 'axios'
import { useDispatch } from 'react-redux'
import { serverUrl } from '../config'
import { setUserData } from '../redux/userSlice'

function useGetCurrentUser() {
  const dispatch = useDispatch()

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const result = await axios.get(`${serverUrl}/api/user/current`, {
          withCredentials: true,
        })
        dispatch(setUserData(result.data))
      } catch (error) {
        dispatch(setUserData(null))
      }
    }
    fetchUser()
  }, [dispatch])
}

export default useGetCurrentUser