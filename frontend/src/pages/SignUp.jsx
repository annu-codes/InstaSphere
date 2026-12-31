import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import logo from "../assets/Logo.png"
import { serverUrl } from '../config'
import { ClipLoader } from "react-spinners"
import{useDispatch} from 'react-redux'
import { setUserData } from '../redux/userSlice'
function SignUp() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [name, setName] = useState("")
  const [userName, setUserName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const dispatch =useDispatch()

const handleSignUp = async (e) => {
  e.preventDefault()
  setError("")
  setLoading(true)
  try {
    const result = await axios.post(
      `${serverUrl}/api/auth/signup`,
      { name, userName: userName.trim(), email: email.trim(), password },
      { withCredentials: true }
    )
    dispatch(setUserData(result.data))
    navigate("/")
  } catch (err) {
    console.log("SIGNUP ERROR:", err)
    setError(err.response?.data?.message || err.message || "Something went wrong")
  } finally {
    setLoading(false)
  }
}
  

  const fieldsetClass =
    "group w-full h-13.75 border-2 border-[#555] rounded-[14px] px-3.75 transition duration-300 focus-within:border-black"
  const legendClass =
    "text-[13px] font-semibold text-[#555] px-1.75 relative -top-0.5 group-focus-within:text-black group-focus-within:font-bold group-has-[input:not(:placeholder-shown)]:text-black group-has-[input:not(:placeholder-shown)]:font-bold"
  const inputClass =
    "w-full h-7.5 border-none outline-none p-0 text-sm bg-transparent"

  return (
    <div className="w-full min-h-screen bg-linear-to-b from-black to-gray-900 flex justify-center items-center p-5">
      <div className="w-205 max-w-full h-auto min-[651px]:h-132.5 bg-white border border-[#333] rounded-2xl flex overflow-hidden">

        <div className="w-1/2 max-[650px]:w-full py-10 px-7.5 max-[650px]:py-8.75 max-[650px]:px-5.5 bg-white flex flex-col items-center">
          <div className="flex items-center justify-center gap-2 mt-1.25 mb-10 text-xl font-semibold">
            <span>Sign Up to</span>
            <img src={logo} alt="InstaSphere" className="w-21.25 h-auto object-contain" />
          </div>

          <form className="w-full flex flex-col gap-5.5" onSubmit={handleSignUp}>
            <fieldset className={fieldsetClass}>
              <legend className={legendClass}>Enter Your Name</legend>
              <input type="text" placeholder=" " required className={inputClass}
                onChange={(e) => setName(e.target.value)} value={name} />
            </fieldset>

            <fieldset className={fieldsetClass}>
              <legend className={legendClass}>Enter Username</legend>
              <input type="text" placeholder=" " required className={inputClass}
                onChange={(e) => setUserName(e.target.value)} value={userName} />
            </fieldset>

            <fieldset className={fieldsetClass}>
              <legend className={legendClass}>Enter Email</legend>
              <input type="email" placeholder=" " required className={inputClass}
                onChange={(e) => setEmail(e.target.value)} value={email} />
            </fieldset>

            <fieldset className={`${fieldsetClass} relative flex items-center pr-3.75`}>
              <legend className={legendClass}>Enter Password</legend>
              <input
                type={showPassword ? "text" : "password"}
                placeholder=" "
                required
                className={`${inputClass} pr-8.75`}
                onChange={(e) => setPassword(e.target.value)}
                value={password}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-0.75 bg-transparent text-black text-base border-none outline-none shadow-none cursor-pointer z-2"
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </fieldset>

            {error && <p className="text-red-500 text-[13px] -mt-3">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11.25 bg-black text-white border-none rounded-xl text-[15px] font-semibold cursor-pointer transition duration-300 hover:bg-[#333] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {loading ? <ClipLoader size={22} color="white" /> : "Sign Up"}
            </button>
          </form>

          <p className="mt-5.5 text-[13px] text-[#555]">
            Already have an account?
            <Link to="/signin" className="text-black font-semibold no-underline ml-1.25 hover:underline">
              SignIn
            </Link>
          </p>
        </div>

        <div className="w-1/2 h-full bg-black rounded-l-[40px] flex flex-col justify-center items-center max-[650px]:hidden">
          <img src="/icon.png" alt="InstaSphere Icon" className="w-30 h-30 object-contain" />
          <h1 className="text-[42px] font-extrabold text-white mt-5 tracking-[1px] text-center">InstaSphere</h1>
          <p className="text-white text-sm mt-3 text-center">Not Just a Platform, It&apos;s a Community.</p>
        </div>

      </div>
    </div>
  )
}

export default SignUp