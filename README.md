# Prajwalan 2k26 - Hackathon Task Tracker

A lightweight web application for digitizing handwritten evaluation feedback and tracking manual task verification during hackathons.

![Prajwalan 2k26](https://img.shields.io/badge/Hackathon-Prajwalan%202k26-purple)
![React](https://img.shields.io/badge/Frontend-React-blue)
![Node.js](https://img.shields.io/badge/Backend-Node.js-green)
![Supabase](https://img.shields.io/badge/Database-Supabase-darkgreen)

## 📋 Overview

This platform exists to digitize handwritten evaluation feedback and track manual task verification. It does **NOT** handle scoring, ranking, or submissions.

### Real-World Flow

1. Admin evaluates teams offline using paper evaluation sheets
2. Admin manually enters tasks extracted from the paper into the website
3. Team Lead logs in and views assigned tasks
4. Team works offline to complete the tasks
5. Admin manually verifies progress by checking the project
6. Admin updates task status on the website

## ✨ Features

### Admin / Organizer
- ✅ Admin login
- ✅ Create and manage Rounds (Round 1, Round 2, Final, etc.)
- ✅ Create and manage Teams
- ✅ Assign one Team Lead account per team
- ✅ Add multiple tasks per team & round
- ✅ Each task includes: What is given, What has to be done, Priority (Mandatory/Normal)
- ✅ Update task status: Done / In Progress / Not Completed
- ✅ Add optional admin remarks
- ✅ Manually advance teams to next round

### Team Lead
- ✅ Team Lead login
- ✅ View round-wise tasks assigned to their team
- ✅ View task priority and admin-verified status
- ✅ Read-only access (no edits, no uploads)

### What This App Does NOT Have
- ❌ No marks/scores
- ❌ No rankings
- ❌ No file uploads
- ❌ No demo or PPT submissions
- ❌ No multiple team member logins

## 🛠️ Tech Stack

- **Frontend**: React + Vite
- **Backend**: Node.js + Express
- **Database**: Supabase (PostgreSQL)
- **Authentication**: JWT-based role authentication

## 📦 Installation

### Prerequisites

- Node.js 18+ installed
- A Supabase account (free tier works)

### 1. Clone the Repository

```bash
cd prajwalan-2k26
```

### 2. Set Up Supabase

Follow the instructions in [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) to:
- Create a Supabase project
- Run the database schema
- Get your API keys

### 3. Configure Environment Variables

**Backend** (`backend/.env`):
```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_KEY=your_supabase_service_role_key
JWT_SECRET=your_super_secret_jwt_key
PORT=5000
```

**Frontend** (`frontend/.env`):
```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 5. Start the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### 6. Access the Application

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

## 🔐 Default Login

After setting up the database, use these credentials:

- **Email**: `admin@prajwalan.com`
- **Password**: `password`

⚠️ **Change this password immediately after first login!**

## 📁 Project Structure

```
prajwalan-2k26/
├── backend/
│   ├── config/
│   │   └── supabase.js       # Supabase client
│   ├── middleware/
│   │   └── auth.js           # JWT authentication
│   ├── routes/
│   │   ├── auth.js           # Login/logout
│   │   ├── users.js          # User management
│   │   ├── teams.js          # Team management
│   │   ├── rounds.js         # Round management
│   │   └── tasks.js          # Task management
│   ├── .env                  # Environment variables
│   ├── package.json
│   └── server.js             # Express server
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable components
│   │   ├── context/          # React contexts
│   │   ├── pages/
│   │   │   ├── admin/        # Admin pages
│   │   │   └── teamlead/     # Team lead pages
│   │   ├── App.jsx
│   │   └── index.css         # Global styles
│   ├── .env
│   ├── index.html
│   └── package.json
├── SUPABASE_SETUP.md         # Database setup guide
└── README.md
```

## 🎨 UI Design

- Dark theme with professional aesthetics
- Status-driven colors for quick visual identification
- Clean, minimal interface focused on functionality
- Responsive design for desktop and tablets

## 🚀 Deployment

### Deploy Backend (e.g., Render, Railway)

1. Set environment variables in your hosting platform
2. Build command: `npm install`
3. Start command: `npm start`

### Deploy Frontend (e.g., Vercel, Netlify)

1. Set `VITE_API_URL` to your deployed backend URL
2. Build command: `npm run build`
3. Publish directory: `dist`

## 📝 License

This project is created for Prajwalan 2k26 Hackathon.

## 🤝 Support

For issues or questions, contact the hackathon organizing team.
