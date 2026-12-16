# EduConnect – Online Learning Management System

EduConnect is a full-stack Online Learning Management System built to simplify online education and course management.

It provides separate dashboards for Students, Instructors, and Admins.

## 🚀 Features

### Student
- User registration and login
- Browse available courses
- Enroll in courses
- Access course lessons
- Track learning progress
- View and submit assignments
- View grades and submission history

### Instructor
- Instructor dashboard
- View assigned courses
- Create lessons
- Create assignments
- View student submissions
- Evaluate assignments and assign marks

### Admin
- Admin dashboard with statistics
- View, search, and filter users
- Edit and delete users
- View and manage courses
- Edit and delete courses

## 🛠️ Technologies Used

**Frontend**
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Axios

**Backend**
- Node.js
- Express.js

**Database**
- MongoDB
- Mongoose

**Authentication**
- JWT
- bcryptjs
- Role-Based Access Control

## 📂 Project Structure

```text
EduConnect-LMS/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
│
├── frontend/
│   ├── src/
│   └── package.json
│
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone Repository

```bash
git clone https://github.com/sabarishramesh1611-cmyk/EduConnect-LMS.git
cd EduConnect-LMS
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start backend:

```bash
npm run dev
```

Backend URL: `http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

## 🔐 Security Features

- Password hashing using bcryptjs
- JWT-based authentication
- Protected API routes
- Role-based authorization
- Input validation
- Student enrollment verification
- Instructor course ownership verification
- Submission and grading authorization

## 🔮 Future Enhancements

- Online payment integration
- Video lecture streaming
- Email notifications
- Course rating and review system

## 👨‍💻 Author

**Sabarish M R**

Computer Science and Engineering Student

GitHub: [sabarishramesh1611-cmyk](https://github.com/sabarishramesh1611-cmyk)

---

⭐ Thank you for checking out EduConnect!