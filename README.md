# PetCare Connect 🐾

A full-stack pet health and care management web application built using the MERN stack.

PetCare Connect helps pet owners manage their pets' information, vaccination records, and daily care reminders through a personal dashboard.

---

## 1. Project Overview

**Project Name:** PetCare Connect

**Project Type:** Full-Stack Web Application

**Architecture:** MERN Stack

### Main Objectives

- Provide a centralized platform for managing pet information.
- Maintain vaccination records and due dates.
- Organize pet care reminders.
- Give each owner a dashboard for their pets and care records.
- Protect user information through authentication and authorization.

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend development |
| Vite | Frontend build tool |
| Tailwind CSS v4 | UI styling |
| React Router | Frontend navigation |
| Axios | API communication |
| Node.js | Backend runtime |
| Express.js | Backend framework |
| MongoDB | Database |
| Mongoose | Database management |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Helmet | Security headers |
| CORS | Cross-origin configuration |

## 3. Application Features

### Owner Panel

- User registration and login.
- Owner dashboard.
- Profile management.
- Password change.
- Add, view, edit and delete pets.
- Manage vaccination records.
- Track vaccination due status.
- Create and manage care reminders.
- Mark reminders as completed.
- View personal dashboard statistics.

## 4. Project Structure

```text
PetCare-Connect/
│
├── client/
│   ├── public/
│   ├── src/
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── validators/
│   ├── .env
│   ├── package.json
│   └── package-lock.json
│
├── .gitignore
└── README.md
```

## 5. Software Requirements

Install the following software before running the project:

1. Node.js (LTS version)
2. npm (included with Node.js)
3. MongoDB Community Server
4. Visual Studio Code

Optional:
- MongoDB Compass
- Git

Download links:

- Node.js: https://nodejs.org/
- MongoDB: https://www.mongodb.com/try/download/community
- MongoDB Compass: https://www.mongodb.com/try/download/compass
- VS Code: https://code.visualstudio.com/
- Git: https://git-scm.com/downloads

## 6. Installation Guide

### Step 1: Get the Project

Download or extract the PetCare-Connect project folder.

Open the project in Visual Studio Code.

Example location:

```powershell
D:\PetCare-Connect
```

### Step 2: Verify Node.js

Open the VS Code terminal:

```bash
node -v
npm -v
```

Both commands should display their installed versions.

### Step 3: Install MongoDB

Install MongoDB Community Server.

On Windows, configure MongoDB as a Windows Service if that option is available.

Check the service using PowerShell:

```powershell
Get-Service MongoDB
```

If it is stopped, run PowerShell as Administrator:

```powershell
Start-Service MongoDB
```

### Step 4: Configure Backend Environment

Navigate to:

```text
PetCare-Connect/server
```

Create a `.env` file.

Add the following configuration:

```env
PORT=5000

MONGO_URI=mongodb://127.0.0.1:27017/petcare_connect

CLIENT_URL=http://localhost:5173

JWT_SECRET=YOUR_RANDOM_SECRET

JWT_EXPIRES_IN=1d

NODE_ENV=development
```

Generate a secure JWT secret using:

```powershell
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Copy the generated value into `JWT_SECRET`.

**Important:** Never upload your `.env` file to GitHub or share your JWT secret publicly.

### Step 5: Install Backend Dependencies

Open a terminal:

```powershell
cd server
npm install
```

This installs the dependencies listed in the backend `package.json`.

### Step 6: Install Frontend Dependencies

Open another terminal:

```powershell
cd client
npm install
```

This installs the frontend dependencies.

### Step 7: Verify API Configuration

Open:

```text
client/src/services/api.js
```

The local development API configuration should point to:

```text
http://localhost:5000/api
```

It should also enable credentials for cookie-based authentication.

Example:

```javascript
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
```

## 7. Running the Application

The backend and frontend must run simultaneously.

### Terminal 1: Start Backend

```powershell
cd server
npm run dev
```

Expected output:

```text
MongoDB Connected Successfully
Server running on port 5000
```

### Terminal 2: Start Frontend

```powershell
cd client
npm run dev
```

Open the URL displayed by Vite, normally:

```text
http://localhost:5173
```

### Backend Health Check

Open:

```text
http://localhost:5000/api/health
```

Expected response:

```json
{
  "success": true,
  "message": "PetCare Connect API is running"
}
```

## 8. Database Information

**Database:** MongoDB

**Database Name:** petcare_connect

**Connection String:**

```text
mongodb://127.0.0.1:27017/petcare_connect
```

### Main Collections

| Collection | Description |
|---|---|
| users | Pet owner accounts |
| pets | Pet information |
| vaccinations | Vaccination records |
| reminders | Pet care reminders |

### Database Relationships

- One owner can have multiple pets.
- One pet can have multiple vaccination records.
- One pet can have multiple care reminders.
- Each pet belongs to its respective owner.

The application uses Mongoose references to manage these relationships.

## 9. Pet Owner Accounts

Register from the sign-in page to create a pet owner account. Administrator accounts from earlier versions can no longer sign in.

Owners can:
- Manage their own profile.
- Manage their pets.
- Manage vaccinations.
- Manage care reminders.
- View their personal dashboard.

## 10. Security Features

- Password hashing using bcryptjs.
- JWT-based authentication.
- HTTP-only authentication cookies.
- Backend authentication middleware.
- Owner-based data access restrictions.
- Input validation.
- CORS configuration.
- Helmet security headers.
- Authentication rate limiting.
- Environment variable protection.

For production deployment, configure HTTPS, production cookie settings, secure database access, and appropriate CSRF protection.

## 11. Troubleshooting

| Problem | Possible Solution |
|---|---|
| Node.js not recognized | Install Node.js and reopen the terminal |
| MongoDB connection failed | Check whether MongoDB service is running |
| MONGO_URI missing | Create the backend `.env` file |
| Cannot find module | Run `npm install` in the correct folder |
| Port 5000 busy | Stop the other process or configure another port |
| CORS error | Check CLIENT_URL and frontend URL |
| Frontend cannot connect | Check whether the backend is running |
| Authentication cookie issue | Check cookie settings and browser configuration |

## 12. Testing Checklist

Before demonstrating the application, verify:

- [ ] Registration works.
- [ ] Login and logout work.
- [ ] Owner dashboard works.
- [ ] Pet CRUD operations work.
- [ ] Vaccination CRUD operations work.
- [ ] Reminder CRUD operations work.
- [ ] Reminder completion works.
- [ ] Profile updates work.
- [ ] Password changes work.
- [ ] Protected routes work.
- [ ] Owner data privacy works.
- [ ] Application works after refreshing the browser.

## 13. Important Notes

- Do not copy `node_modules` when transferring the project.
- Do not upload `.env` files to public repositories.
- Install dependencies using `npm install`.
- Keep database backups in a secure location.
- Creating a fresh database does not transfer existing user data.
- Use MongoDB Database Tools (`mongodump` and `mongorestore`) when transferring an existing database.
- Create new environment secrets for each deployment environment.

## 14. Future Improvements

Possible future enhancements:

- Email notifications.
- Veterinary appointment management.
- Pet medical document uploads.
- Advanced health tracking.
- Cloud deployment.
- Progressive Web App support.

---

## 15. Project Information

**Project:** PetCare Connect

**Category:** Full-Stack Web Application

**Frontend:** React + Vite

**Backend:** Node.js + Express.js

**Database:** MongoDB

**Purpose:** Pet health and care management

**Documentation:** README.md

---

*PetCare Connect – Making pet care management simpler and more organized.*
