# Tech Project - Project Management & Task Board

A full-stack web application for managing projects, tasks, and team collaboration with role-based access control (Admin/Member).

## Features

✨ **Project Management**

- Create and manage projects with deadlines
- Track project status (Planning, Active, Completed)
- Assign team members to projects
- View project metrics and progress

📋 **Task Board**

- Kanban-style task board with status columns (Todo, In Progress, Review, Done)
- Create and assign tasks to team members
- Update task status with drag-and-drop or dropdown
- Set task priority (Low, Medium, High) and due dates
- Task descriptions and detailed information

👥 **User Management**

- Role-based access control (Admin, Member)
- Admin dashboard for user and project oversight
- Member project dashboard with assigned tasks
- Secure authentication with JWT tokens
- Password hashing with bcryptjs

🎨 **User Interface**

- Responsive design that works on all screen sizes
- Modern dark theme with Tailwind CSS
- Real-time updates and notifications
- Mobile-friendly task management

## Tech Stack

### Frontend

- **React 19** - UI library
- **Vite** - Lightning-fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client for API requests
- **Lucide React** - Beautiful icon library
- **React Hot Toast** - Toast notifications

### Backend

- **Node.js + Express.js** - Server framework
- **MongoDB + Mongoose** - Database and ODM
- **JWT (jsonwebtoken)** - Authentication
- **bcryptjs** - Password hashing
- **Express Validator** - Input validation
- **CORS** - Cross-origin resource sharing
- **Nodemon** - Development auto-reload

## Project Structure

```
tech_project/
├── frontend/                      # React frontend application
│   ├── src/
│   │   ├── components/           # Reusable React components
│   │   │   ├── AppShell.jsx      # Main layout wrapper
│   │   │   └── ProtectedRoute.jsx # Auth-protected routes
│   │   ├── pages/                # Page components
│   │   │   ├── AuthPage.jsx      # Login/Signup
│   │   │   ├── DashboardPage.jsx # Admin dashboard
│   │   │   └── ProjectsPage.jsx  # Projects & Tasks
│   │   ├── context/              # React context
│   │   │   └── AuthContext.jsx   # Auth state management
│   │   ├── api/                  # API client
│   │   │   └── client.js         # Axios configuration
│   │   ├── main.jsx              # Entry point
│   │   └── App.jsx               # Main app component
│   ├── package.json
│   ├── vite.config.js            # Vite configuration
│   └── .gitignore                # Git ignore rules
│
├── backend/                       # Node.js/Express backend
│   ├── src/
│   │   ├── controllers/          # Business logic handlers
│   │   │   ├── authController.js      # Auth logic
│   │   │   ├── projectController.js   # Project operations
│   │   │   ├── taskController.js      # Task operations
│   │   │   ├── userController.js      # User operations
│   │   │   └── dashboardController.js # Dashboard stats
│   │   ├── routes/               # API routes
│   │   │   ├── authRoutes.js
│   │   │   ├── projectRoutes.js
│   │   │   ├── taskRoutes.js
│   │   │   ├── userRoutes.js
│   │   │   └── dashboardRoutes.js
│   │   ├── models/               # Mongoose schemas
│   │   │   ├── User.js
│   │   │   ├── Project.js
│   │   │   └── Task.js
│   │   ├── middleware/           # Custom middleware
│   │   │   ├── auth.js           # JWT authentication
│   │   │   ├── errorHandler.js   # Error handling
│   │   │   └── validateRequest.js # Request validation
│   │   ├── config/               # Configuration
│   │   │   └── db.js             # Database connection
│   │   ├── utils/                # Utility functions
│   │   │   ├── asyncHandler.js   # Async error handling
│   │   │   └── generateToken.js  # JWT token generation
│   │   ├── app.js                # Express app setup
│   │   └── server.js             # Server entry point
│   ├── .env.example              # Environment variables template
│   ├── .gitignore                # Git ignore rules
│   ├── package.json
│   └── package-lock.json
│
└── README.md                      # This file
```

## Prerequisites

- **Node.js** (v14 or higher)
- **npm** or **yarn**
- **MongoDB** (local or Atlas cloud database)

## Installation

### 1. Clone the Repository

```bash
cd tech_project
```

### 2. Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Configure your environment variables in .env
# Update MONGODB_URI with your MongoDB connection string
# Set JWT_SECRET for token generation
```

### 3. Setup Frontend

```bash
cd ../frontend

# Install dependencies
npm install
```

## Configuration

### Backend (.env)

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/tech_project
JWT_SECRET=your_secret_key_here
NODE_ENV=development
```

### Frontend (Environment)

The frontend connects to the backend API at `http://localhost:5000/api` by default.

## Running the Project

### Option 1: Run Both Simultaneously (Recommended)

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

Backend will run on: **http://localhost:5000**
Frontend will run on: **http://localhost:5173**

### Option 2: Production Build

**Backend:**

```bash
cd backend
npm start
```

**Frontend:**

```bash
cd frontend
npm run build
npm run preview
```

## API Endpoints

### Authentication

- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires auth)

### Projects (requires authentication)

- `GET /api/projects` - Get all projects (filtered by role)
- `POST /api/projects` - Create project (Admin only)
- `GET /api/projects/:id` - Get project by ID
- `PUT /api/projects/:id` - Update project (Admin only)
- `DELETE /api/projects/:id` - Delete project (Admin only)

### Tasks (requires authentication)

- `GET /api/tasks?projectId=:projectId` - Get tasks by project
- `POST /api/tasks` - Create task (Admin only)
- `PATCH /api/tasks/:id/status` - Update task status (Admin or assignee)
- `PUT /api/tasks/:id` - Update task (Admin only)
- `DELETE /api/tasks/:id` - Delete task (Admin only)

### Users (requires authentication)

- `GET /api/users?search=:query` - Get all users with optional search (Admin only)

### Dashboard (requires authentication)

- `GET /api/dashboard/overview` - Get dashboard stats and overview

## User Roles

### Admin

- Create, edit, and delete projects
- Create, edit, and delete tasks
- Assign team members to projects
- View all projects and tasks
- Manage user roles

### Member

- View assigned projects
- View and update assigned tasks
- Change task status
- Cannot create, edit, or delete projects/tasks

## Getting Started

1. **Register/Login** - Create an account with admin or member role
2. **Create Project** (Admin) - Set up a new project with team members
3. **Create Tasks** (Admin) - Add tasks to projects and assign them
4. **Update Tasks** (Admin/Member) - Move tasks through the workflow
5. **Track Progress** - Monitor project metrics and task completion

## Development

### Available Scripts

**Backend:**

```bash
npm run dev      # Start development server with auto-reload
npm start        # Start production server
npm test         # Run tests (not configured)
```

**Frontend:**

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run lint     # Run ESLint
npm run preview  # Preview production build
```

## Troubleshooting

### Backend won't start

- Check MongoDB is running and connection string is correct in `.env`
- Verify port 5000 is not in use
- Check all dependencies are installed: `npm install`

### Frontend won't load

- Ensure backend is running on port 5000
- Clear browser cache and reload
- Check browser console for API errors

### MongoDB connection error

- Verify MongoDB service is running
- Check connection string format: `mongodb://[username:password@]host:port/database`
- For MongoDB Atlas, ensure IP is whitelisted

## Security Notes

- JWT tokens are stored securely and expire automatically
- Passwords are hashed using bcryptjs
- CORS is configured for frontend URL only
- Input validation on all API endpoints
- Never commit `.env` file - use `.env.example` as template

## Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Commit changes: `git commit -m "Add your feature"`
3. Push to branch: `git push origin feature/your-feature`
4. Submit a pull request

## License

ISC

## Support

For issues or questions, please open an issue in the repository.

---

**Happy coding! 🚀**
