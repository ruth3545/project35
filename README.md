# EduAI Tutor - Complete Android App & Backend

A professional offline-first Android educational application with AI mentorship, Python execution, and premium subscriptions. Built with native Android (Kotlin), Node.js/Express backend, and MongoDB.

## 📁 Project Structure

```
PROJECT2/
├── EduAITutor/              # Android App
│   ├── app/
│   │   ├── src/main/
│   │   │   ├── java/com/eduai/tutor/
│   │   │   │   ├── activities/      # Activity classes
│   │   │   │   ├── adapters/        # RecyclerView adapters
│   │   │   │   ├── ai/              # AI integration
│   │   │   │   ├── analytics/       # Analytics
│   │   │   │   ├── api/             # Retrofit services
│   │   │   │   ├── compiler/        # Chaquopy Python execution
│   │   │   │   ├── database/        # Room Database
│   │   │   │   ├── di/              # Dependency Injection
│   │   │   │   ├── fragments/       # Fragment classes
│   │   │   │   ├── models/          # Data models
│   │   │   │   ├── repository/      # Data repositories
│   │   │   │   ├── services/        # Background services
│   │   │   │   ├── subscriptions/   # Billing
│   │   │   │   ├── utils/           # Utilities
│   │   │   │   ├── viewmodels/      # MVVM ViewModels
│   │   │   │   ├── workers/         # WorkManager
│   │   │   │   └── EduAIApplication.kt
│   │   │   ├── res/
│   │   │   │   ├── layout/          # XML layouts
│   │   │   │   ├── drawable/        # Icons & drawables
│   │   │   │   └── values/          # Colors, strings, dimensions
│   │   │   └── AndroidManifest.xml
│   │   ├── build.gradle.kts
│   │   └── proguard-rules.pro
│   ├── build.gradle.kts
│   ├── settings.gradle.kts
│   └── .gitignore
│
└── EduAIBackend/            # Node.js Backend
    ├── models/              # MongoDB models
    ├── routes/              # Express routes
    ├── middleware/          # Auth & custom middleware
    ├── controllers/         # Route controllers
    ├── services/            # Business logic
    ├── utils/               # Utilities
    ├── scripts/             # Database setup scripts
    ├── server.js            # Entry point
    ├── package.json
    ├── .env.example
    └── .gitignore
```

## 🔧 Tech Stack

### Android Frontend
- **Language**: Kotlin
- **UI Framework**: Android Jetpack, Material Design 3
- **Database**: Room Database (offline), MongoDB Atlas (cloud)
- **Architecture**: MVVM + Repository Pattern
- **Networking**: Retrofit2, OkHttp3
- **Dependency Injection**: Hilt
- **Python Execution**: Chaquopy
- **Background Tasks**: WorkManager
- **Sync**: WorkManager + Firebase (optional)

### Backend Server
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB Atlas
- **Authentication**: JWT
- **AI**: Google Gemini API
- **Password Hashing**: bcryptjs
- **Rate Limiting**: express-rate-limit

## 🚀 Quick Start

### Prerequisites
- Android Studio (latest)
- Node.js 16+ and npm
- MongoDB Atlas account
- Google Gemini API key
- Git

### Backend Setup

1. **Clone and navigate:**
   ```bash
   cd /home/superkevin35/Desktop/PROJECT2/EduAIBackend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment:**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your MongoDB URI, JWT secret, and Gemini API key.

4. **Start server:**
   ```bash
   npm run dev     # Development with nodemon
   npm start       # Production
   ```

   Server runs on `http://localhost:5000`

5. **Test health endpoint:**
   ```bash
   curl http://localhost:5000/api/health
   ```

### Android Setup

1. **Open in Android Studio:**
   - File → Open → Select `EduAITutor` directory

2. **Configure backend URL:**
   - Edit `app/src/main/java/com/eduai/tutor/di/NetworkModule.kt`
   - Update `BASE_URL` to your backend server

3. **Build APK:**
   ```bash
   ./gradlew build
   ```

4. **Run on emulator/device:**
   ```bash
   ./gradlew installDebug
   ```

## 🎯 Key Features

### Offline-First Architecture
- All lessons cached in Room Database
- Download individual lessons (not entire courses)
- Automatic background sync when online
- WorkManager handles interrupted syncs

### AI Mentor System
- Context-aware Gemini AI integration
- Understands current lesson, progress, errors
- Freemium: 2 AI questions/session (free users)
- Premium: Unlimited AI questions

### Python Compiler
- Run Python code locally via Chaquopy
- Full offline support
- No internet required for code execution
- Syntax highlighting
- Output/error console

### Subscription System
- Google Play Billing integration
- Freemium model enforcement
- Premium status tracking
- Subscription management

### Background Sync
- Syncs progress automatically
- Uploads notes when online
- Syncs compiler history
- Optimized for battery & data usage

## 📱 Main Screens

### 1. MainActivity (Home)
- Course cards (Python Basics, Cybersecurity, HTML/CSS)
- Downloaded lessons section
- Progress overview
- Study streak display
- AI recommendations

### 2. LessonActivity
- Lesson title and explanation
- Code examples
- Practice exercises
- Progress indicator
- Offline availability badge
- Download lesson button
- Open Compiler button
- Ask AI Mentor button
- Notes section

### 3. CompilerActivity
- Code editor with syntax highlighting
- Run button
- Output console
- Error console
- Compiler history
- Save/load code snippets

### 4. LoginActivity
- Email/password login
- Registration link

### 5. RegisterActivity
- Full name, email, password registration

## 🔐 Authentication & Security

- JWT-based authentication
- Bcrypt password hashing (bcryptjs)
- Secure credential storage (EncryptedSharedPreferences)
- Environment variables for secrets
- Rate limiting on all API endpoints
- HTTPS recommended for production

## 🗄️ Database Schema

### Room Database (Local)
```
- lessons
- progress
- notes
- compiler_history
- ai_sessions
- user_stats
- downloaded_lessons
```

### MongoDB (Cloud)
```
- users
- subscriptions
- lesson_progress
- ai_history
- analytics
- compiler_logs
- study_sessions
```

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh-token` - Refresh JWT

### Lessons
- `GET /api/lessons` - Get all lessons
- `GET /api/lessons/:courseId` - Get course lessons
- `GET /api/lessons/detail/:lessonId` - Get single lesson

### Progress
- `GET /api/progress` - Get user progress
- `POST /api/progress` - Update progress
- `POST /api/progress/sync` - Sync progress batch

### AI Mentor
- `POST /api/ai/mentor` - Ask AI mentor question
- `POST /api/ai/summarize` - Generate lesson summary

### Compiler
- `POST /api/compiler/execute` - Execute code

### Subscription
- `GET /api/subscription/status` - Get subscription status
- `POST /api/subscription/validate-purchase` - Validate purchase

## 🛠️ Development

### Adding New Lessons

Create lessons via API or database scripts:

```javascript
// Example lesson
{
  courseId: "python-basics",
  title: "Introduction to Variables",
  explanation: "Variables store data values...",
  codeExample: "name = 'Python'\nprint(name)",
  exercise: "Create a variable with your name",
  difficulty: "beginner",
  order: 1
}
```

### Adding Custom Features

1. **New Screen**: Create Activity in `activities/`
2. **New API Service**: Add to `api/ApiServices.kt`
3. **New Database Entity**: Add to `models/Models.kt` and DAO in `database/`
4. **New ViewModel**: Create in `viewmodels/`
5. **New Repository**: Create in `repository/`

## 🧪 Testing

### Backend Tests
```bash
npm test
```

### Android Tests
```bash
./gradlew test
./gradlew connectedAndroidTest
```

## 📊 Performance Optimization

- **APK Size**: Optimized ProGuard rules, minimal dependencies
- **RAM**: Lazy loading, efficient database queries
- **Battery**: WorkManager instead of services, optimized sync intervals
- **Network**: Smart caching, delta syncing, batch API calls

## 🔄 Deployment

### Backend Deployment
1. Set up Node.js server (Heroku, Railway, AWS EC2)
2. Configure MongoDB Atlas cluster
3. Set environment variables
4. Deploy: `git push` (or `npm start`)

### Android Release
1. Configure signing key
2. Build release APK/AAB: `./gradlew bundleRelease`
3. Upload to Google Play Console

## 📝 Environment Variables

### Backend (.env)
```
MONGODB_URI=your_mongodb_connection
JWT_SECRET=your_jwt_secret
JWT_EXPIRY=7d
PORT=5000
NODE_ENV=production
GEMINI_API_KEY=your_gemini_key
GEMINI_API_URL=https://generativelanguage.googleapis.com/v1beta/models
```

### Android
- Backend URL in `NetworkModule.kt`
- API keys: Never hardcode, use backend-proxied endpoints

## 🐛 Troubleshooting

### App won't connect to backend
- Check backend is running: `curl http://localhost:5000/api/health`
- Verify BASE_URL in `NetworkModule.kt`
- Check firewall/port forwarding

### Database errors
- Clear Room DB: `adb shell pm clear com.eduai.tutor`
- Reset MongoDB: Use MongoDB Compass

### AI responses not working
- Verify Gemini API key in backend `.env`
- Check API rate limits
- Test: `curl -X POST http://localhost:5000/api/ai/mentor`

## 📚 Resources

- [Android Documentation](https://developer.android.com)
- [Express.js Guide](https://expressjs.com)
- [MongoDB Documentation](https://docs.mongodb.com)
- [Jetpack Components](https://developer.android.com/jetpack)
- [Chaquopy Documentation](https://chaquo.com/chaquopy)

## 📄 License

MIT License - Free to use and modify

## 🤝 Support

For issues or questions:
1. Check GitHub Issues
2. Review documentation
3. Create detailed bug report with logs

---

**EduAI Tutor** - Making education accessible, affordable, and AI-powered for everyone.
