import { v2 as cloudinary } from 'cloudinary'
import dotenv from 'dotenv'
import fs from 'fs'
dotenv.config()

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

const uploadOnCloudinary = async (file) => {
  try {
    const result = await cloudinary.uploader.upload(file, {
      resource_type: 'auto',
    })
    fs.unlinkSync(file) // local temp file delete
    return result.secure_url
  } catch (error) {
    console.log('CLOUDINARY ERROR:', error)
    if (file && fs.existsSync(file)) fs.unlinkSync(file)
    return null
  }
}

export default uploadOnCloudinary