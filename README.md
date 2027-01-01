# 🌐 InstaSphere – Social Media Web Application

InstaSphere is a full-stack social media web application inspired by Instagram. It allows users to connect, share content and interact through a modern and responsive interface.

## 🚀 Live Demo

- **Frontend:** https://instasphere-16zj.onrender.com
- **Backend:** https://instasphere-backend.onrender.com

## ✨ Features

- User authentication and authorization
- User registration and login
- User profiles
- Share and manage posts
- Image uploads using Cloudinary
- Real-time communication using Socket.IO
- Responsive user interface

## 🛠️ Tech Stack

**Frontend**
- React.js
- Vite
- Tailwind CSS
- Redux Toolkit
- Axios
- React Router

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Socket.IO
- Cloudinary

## 📁 Project Structure

```text
InstaSphere/
├── backend/
│   ├── index.js
│   ├── package.json
│   └── ...
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/annu-codes/InstaSphere.git
cd InstaSphere
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file and configure your environment variables:

```env
PORT=5000
MONGO_URL=your_mongodb_url
JWT_SECRET=your_jwt_secret
EMAIL=your_email
EMAIL_PASS=your_email_password
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_SECRET=your_cloudinary_secret
```

Start the backend:

```bash
npm run dev
```

### 3. Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

## 🔐 Environment Variables

Keep your actual credentials private. Never commit `.env` files to GitHub.

## 👩‍💻 Developer

**Anushka Maurya**

- GitHub: [@annu-codes](https://github.com/annu-codes)
- Portfolio: [Visit Portfolio](https://annu-codes.github.io/Portfolio/)

---

⭐ If you like this project, consider giving it a star!

**Built with ❤️ using the MERN Stack.**
