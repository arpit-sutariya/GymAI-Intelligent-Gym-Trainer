# ⚡ GymAI – Intelligent Gym Trainer

An AI-powered full-stack fitness web application that uses **real-time computer vision** to detect body poses and count exercise reps through your webcam — with user authentication, workout tracking, and a progress dashboard.

## 🧠 How It Works

1. **MediaPipe Pose** detects 33 body landmarks from your webcam feed in real time
2. A custom `PoseModule` calculates joint angles using `atan2` between 3 landmarks
3. Angles are interpolated into a 0–100% rep completion range via `numpy.interp`
4. A rep is counted when movement completes a full **0% → 100% → 0%** range of motion
5. Results are sent to the **Flask REST API**, stored in **PostgreSQL**, and visualized on the **React dashboard**

---

## 🏋️ Supported Exercises

| Exercise | Landmarks Used | Tracking Method |
|---|---|---|
| 💪 Bicep Curls | Shoulder → Elbow → Wrist | Arm angle interpolation |
| 🤸 Push-Ups | Both arm angles + hand distance | Dual arm + proximity check |
| 🏋️ Squats | Hip → Knee → Ankle (both legs) | Averaged leg angle |
| 🦵 Lunges | Knee + hip angle detection | Threshold-based position check |
| 🔥 Crunches | Right leg angle | Single leg angle interpolation |
| ⚡ Plank | Knee straightness | Angle threshold check |

---

## 🛠️ Tech Stack

**Frontend**
- React 18, React Router v6
- Recharts (progress charts)
- Axios with JWT interceptor + auto-refresh
- CSS Variables design system (no UI library)

**Backend**
- Python, Flask, Flask-JWT-Extended
- SQLAlchemy ORM, PostgreSQL
- Flask-Bcrypt (password hashing)
- Redis (token blacklist + session caching)
- Flask-CORS

**CV Engine**
- Python, OpenCV
- MediaPipe Pose
- NumPy

---

## 📁 Project Structure

```
intelligent-gym-trainer/
│
├── backend/
│   ├── app/
│   │   ├── __init__.py         # Flask app factory
│   │   ├── config.py           # Dev / Prod / Test configs
│   │   ├── models/
│   │   │   ├── user.py         # User model
│   │   │   └── workout.py      # WorkoutSession + ExerciseSet models
│   │   ├── routes/
│   │   │   ├── auth.py         # Register, Login, Logout, Refresh
│   │   │   ├── workout.py      # Session CRUD + stats
│   │   │   └── user.py         # Profile management
│   │   └── middleware/
│   │       └── jwt_callbacks.py  # Token blacklist via Redis
│   ├── run.py
│   └── requirements.txt
│
├── frontend/
│   └── src/
│       ├── App.jsx             # Routes + layout
│       ├── context/
│       │   └── AuthContext.jsx # Global auth state
│       ├── services/
│       │   └── api.js          # Axios + JWT interceptor
│       ├── components/
│       │   ├── ui/             # Button, Input, Card, Badge
│       │   └── layout/         # Navbar, ProtectedRoute
│       └── pages/
│           ├── Login.jsx
│           ├── Register.jsx
│           ├── Dashboard.jsx   # Stats + charts
│           ├── Workout.jsx     # Log sessions
│           ├── History.jsx     # Session history
│           └── Profile.jsx     # Account settings
│
├── PoseModule.py               # CV pose detection engine
├── curls.py / pushup.py / ...  # Per-exercise scripts
└── .gitignore
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create new account |
| POST | `/api/auth/login` | Login, returns JWT tokens |
| DELETE | `/api/auth/logout` | Revoke access token |
| POST | `/api/auth/refresh` | Get new access token |
| GET | `/api/auth/me` | Get current user |

### Workouts
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/workouts/sessions` | Log a new session |
| GET | `/api/workouts/sessions` | Get all sessions (with filters) |
| GET | `/api/workouts/sessions/:id` | Get single session |
| DELETE | `/api/workouts/sessions/:id` | Delete a session |
| POST | `/api/workouts/sessions/:id/sets` | Add set to session |
| GET | `/api/workouts/stats` | Aggregate stats for dashboard |

### User
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/user/profile` | Get profile |
| PUT | `/api/user/profile` | Update username / email |
| PUT | `/api/user/profile/password` | Change password |
| DELETE | `/api/user/profile` | Delete account |

---

## ⚙️ Installation & Setup

### Prerequisites
- Python 3.9+
- Node.js 18+
- PostgreSQL
- Redis

### Backend

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Fill in your DATABASE_URL, REDIS_URL, and secret keys in .env
flask init-db
python run.py
```

### Frontend

```bash
cd frontend
npm install
npm start
```

The React app runs on `http://localhost:3000` and proxies API calls to `http://localhost:5000`.

### CV Engine (Standalone)

```bash
pip install opencv-python mediapipe numpy
python curls.py      # or pushup.py, squat.py, etc.
```

---

## 🔐 Environment Variables

Create a `.env` file in `/backend` based on `.env.example`:

```env
FLASK_ENV=development
SECRET_KEY=your-secret-key
JWT_SECRET_KEY=your-jwt-secret
DATABASE_URL=postgresql://user:password@localhost:5432/gym_trainer
REDIS_URL=redis://localhost:6379/0
```

---

## 🚀 Deployment

**Backend** → Deploy to [Railway](https://railway.app) or [Render](https://render.com)  
**Frontend** → Deploy to [Vercel](https://vercel.com) or [Netlify](https://netlify.com)  
**Database** → Use [Supabase](https://supabase.com) (free PostgreSQL) or Railway  
**Redis** → Use [Upstash](https://upstash.com) (free Redis)

---

## 🗓️ Roadmap

- [ ] Live webcam workout page integrated with pose engine via WebSocket
- [ ] Form accuracy scoring (0–100%) based on joint angle thresholds
- [ ] Voice feedback for rep counts
- [ ] Weekly workout streak tracker
- [ ] Mobile-responsive PWA

---

## 📄 License

This project is licensed under the terms of the [LICENSE](LICENSE) file.
