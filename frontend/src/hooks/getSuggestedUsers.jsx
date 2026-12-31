import { useEffect } from 'react'
import axios from 'axios'
import { useDispatch, useSelector } from 'react-redux'
import { serverUrl } from '../config'
import { setSuggestedUsers } from '../redux/userSlice'

function useGetSuggestedUsers() {
  const dispatch = useDispatch()
  const { userData } = useSelector((state) => state.user)

  useEffect(() => {
    if (!userData) return
    const fetchUsers = async () => {
      try {
        const result = await axios.get(`${serverUrl}/api/user/suggested`, {
          withCredentials: true,
        })
        dispatch(setSuggestedUsers(result.data))
      } catch (error) {
        console.log('SUGGESTED USERS ERROR:', error)
      }
    }
    fetchUsers()
  }, [userData, dispatch])
}

export default useGetSuggestedUsers