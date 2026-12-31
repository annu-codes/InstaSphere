import dotenv from "dotenv"
import bcrypt from "bcryptjs"
import connectDb from "./config/db.js"
import User from "./models/user.model.js"

dotenv.config({ path: "./backend/.env" })

const demoUsers = [
  {
    name: "Rohan Verma",
    userName: "rohan_verma",
    email: "rohan@example.com",
    bio: "Photography & Travel",
    profession: "Photographer",
  },
  {
    name: "Priya Sharma",
    userName: "priya_sharma",
    email: "priya@example.com",
    bio: "UI/UX Designer",
    profession: "Designer",
  },
  {
    name: "Kabir Singh",
    userName: "kabir_tech",
    email: "kabir@example.com",
    bio: "Full Stack Developer",
    profession: "Software Engineer",
  },
  {
    name: "Ananya Gupta",
    userName: "ananya_art",
    email: "ananya@example.com",
    bio: "Digital Artist & Illustrator",
    profession: "Artist",
  },
  {
    name: "Vikram Patel",
    userName: "vikram_fit",
    email: "vikram@example.com",
    bio: "Fitness & Lifestyle",
    profession: "Coach",
  },
]

const seed = async () => {
  await connectDb()
  const hashedPassword = await bcrypt.hash("123456", 10)

  for (const u of demoUsers) {
    const exists = await User.findOne({ userName: u.userName })
    if (!exists) {
      await User.create({ ...u, password: hashedPassword })
      console.log(`Created user: ${u.userName}`)
    } else {
      console.log(`Already exists: ${u.userName}`)
    }
  }
  process.exit(0)
}

seed().catch((err) => {
  console.error("Seed error:", err)
  process.exit(1)
})
