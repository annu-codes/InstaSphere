import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { serverUrl } from '../config'
import { ClipLoader } from "react-spinners"

const OTP_SECONDS =60 // 5 minute, backend ki expiry ke barabar

function ForgotPassword() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState("")
  const [otp, setOtp] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [error, setError] = useState("")
  const [info, setInfo] = useState("")
  const [timeLeft, setTimeLeft] = useState(OTP_SECONDS)

  // Step 2 me countdown chalao
  useEffect(() => {
    if (step !== 2 || timeLeft <= 0) return
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000)
    return () => clearTimeout(id)
  }, [step, timeLeft])

  const formatTime = (s) => {
    const m = String(Math.floor(s / 60)).padStart(2, "0")
    const sec = String(s % 60).padStart(2, "0")
    return `${m}:${sec}`
  }

  const handleSendOtp = async (e) => {
    e.preventDefault()
    setError("")
    setInfo("")
    setLoading(true)
    try {
      await axios.post(`${serverUrl}/api/auth/send-otp`, { email }, { withCredentials: true })
      setTimeLeft(OTP_SECONDS)
      setStep(2)
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  const handleResendOtp = async () => {
    setError("")
    setInfo("")
    setResending(true)
    try {
      await axios.post(`${serverUrl}/api/auth/send-otp`, { email }, { withCredentials: true })
      setOtp("")
      setTimeLeft(OTP_SECONDS)
      setInfo("New OTP sent to your email")
    } catch (err) {
      setError(err.response?.data?.message || "Could not resend OTP")
    } finally {
      setResending(false)
    }
  }

  const handleVerifyOtp = async (e) => {
    e.preventDefault()
    setError("")
    setInfo("")
    setLoading(true)
    try {
      await axios.post(`${serverUrl}/api/auth/verify-otp`, { email, otp }, { withCredentials: true })
      setStep(3)
    } catch (err) {
      setError(err.response?.data?.message || "Invalid OTP")
    } finally {
      setLoading(false)
    }
  }

  const handleResetPassword = async (e) => {
    e.preventDefault()
    setError("")
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match")
      return
    }
    setLoading(true)
    try {
      await axios.post(
        `${serverUrl}/api/auth/reset-password`,
        { email, password: newPassword },
        { withCredentials: true }
      )
      navigate("/signin")
    } catch (err) {
      setError(err.response?.data?.message || "Could not reset password")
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
  const buttonClass =
    "w-full h-11.25 bg-black text-white border-none rounded-xl text-[15px] font-semibold cursor-pointer transition duration-300 hover:bg-[#333] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center"

  return (
    <div className="w-full min-h-screen bg-linear-to-b from-black to-gray-900 flex justify-center items-center p-5">
      <div className="w-[90%] max-w-125 bg-white rounded-2xl border border-[#333] p-8 flex flex-col items-center">

        <h2 className="text-2xl font-semibold mb-1">
          {step === 1 && "Forgot Password"}
          {step === 2 && "Verify OTP"}
          {step === 3 && "Reset Password"}
        </h2>
        <p className="text-[13px] text-[#555] mb-7 text-center">
          {step === 1 && "Enter your email and we'll send you an OTP."}
          {step === 2 && `Enter the OTP sent to ${email}`}
          {step === 3 && "Choose a new password for your account."}
        </p>

        {step === 1 && (
          <form className="w-full flex flex-col gap-5.5" onSubmit={handleSendOtp}>
            <fieldset className={fieldsetClass}>
              <legend className={legendClass}>Enter Email</legend>
              <input type="email" placeholder=" " required className={inputClass}
                onChange={(e) => setEmail(e.target.value)} value={email} />
            </fieldset>
            {error && <p className="text-red-500 text-[13px] -mt-3">{error}</p>}
            <button type="submit" disabled={loading} className={buttonClass}>
              {loading ? <ClipLoader size={22} color="white" /> : "Send OTP"}
            </button>
          </form>
        )}

        {step === 2 && (
          <form className="w-full flex flex-col gap-5.5" onSubmit={handleVerifyOtp}>
            <fieldset className={fieldsetClass}>
              <legend className={legendClass}>Enter OTP</legend>
              <input type="text" inputMode="numeric" maxLength={6} placeholder=" " required className={inputClass}
                onChange={(e) => setOtp(e.target.value)} value={otp} />
            </fieldset>

            {/* Timer / Resend */}
            <div className="flex items-center justify-between -mt-2 text-[13px]">
              {timeLeft > 0 ? (
                <span className="text-[#555]">
                  OTP expires in <span className="font-semibold text-black">{formatTime(timeLeft)}</span>
                </span>
              ) : (
                <span className="text-red-500 font-semibold">OTP expired</span>
              )}

              <button
                type="button"
                onClick={handleResendOtp}
                disabled={timeLeft > 0 || resending}
                className="font-semibold text-black bg-transparent border-none cursor-pointer hover:underline disabled:text-gray-400 disabled:no-underline disabled:cursor-not-allowed"
              >
                {resending ? "Sending..." : "Resend OTP"}
              </button>
            </div>

            {error && <p className="text-red-500 text-[13px] -mt-3">{error}</p>}
            {info && <p className="text-green-600 text-[13px] -mt-3">{info}</p>}

            <button type="submit" disabled={loading || timeLeft === 0} className={buttonClass}>
              {loading ? <ClipLoader size={22} color="white" /> : "Verify OTP"}
            </button>
          </form>
        )}

        {step === 3 && (
          <form className="w-full flex flex-col gap-5.5" onSubmit={handleResetPassword}>
            <fieldset className={`${fieldsetClass} relative flex items-center pr-3.75`}>
              <legend className={legendClass}>New Password</legend>
              <input
                type={showPassword ? "text" : "password"}
                placeholder=" "
                required
                className={`${inputClass} pr-8.75`}
                onChange={(e) => setNewPassword(e.target.value)}
                value={newPassword}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-0.75 bg-transparent text-black text-base border-none outline-none shadow-none cursor-pointer z-2"
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </fieldset>

            <fieldset className={fieldsetClass}>
              <legend className={legendClass}>Confirm Password</legend>
              <input
                type={showPassword ? "text" : "password"}
                placeholder=" "
                required
                className={inputClass}
                onChange={(e) => setConfirmPassword(e.target.value)}
                value={confirmPassword}
              />
            </fieldset>
            {error && <p className="text-red-500 text-[13px] -mt-3">{error}</p>}
            <button type="submit" disabled={loading} className={buttonClass}>
              {loading ? <ClipLoader size={22} color="white" /> : "Reset Password"}
            </button>
          </form>
        )}

        <p className="mt-6 text-[13px] text-[#555]">
          Back to
          <Link to="/signin" className="text-black font-semibold ml-1.25 hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  )
}

export default ForgotPassword