import { useEffect } from 'react'
import axios from 'axios'
import { useDispatch, useSelector } from 'react-redux'
import { serverUrl } from '../config'
import { setLoopData } from '../redux/loopSlice'

function useGetAllLoops() {
  const dispatch = useDispatch()
  const { userData } = useSelector((state) => state.user)

  useEffect(() => {
    if (!userData) return
    const fetchLoops = async () => {
      try {
        const result = await axios.get(`${serverUrl}/api/loop/getAll`, {
          withCredentials: true,
        })
        dispatch(setLoopData(result.data))
      } catch (error) {
        console.log('GET LOOPS ERROR:', error)
      }
    }
    fetchLoops()
  }, [userData, dispatch])
}

export default useGetAllLoops