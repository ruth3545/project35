# EduAI Tutor - Complete Setup Guide

## 📋 Prerequisites

- **Java/Kotlin**: Install JDK 11+ and Android SDK
- **Node.js**: v16 or higher
- **MongoDB**: MongoDB Atlas account (free tier available)
- **Gemini API**: Get API key from Google AI Studio
- **Android Studio**: Latest version
- **Git**: For version control

## 🔑 Step 1: Get Required Credentials

### MongoDB Atlas
1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create new project and cluster
4. Get connection string: `mongodb+srv://user:pass@cluster.mongodb.net/eduai_tutor`

### Google Gemini API
1. Visit https://makersuite.google.com/app/apikey
2. Create new API key
3. Save the key

### JWT Secret (Backend)
Generate a secure random string:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 🚀 Step 2: Backend Setup

### 2.1 Navigate to Backend Directory
```bash
cd /home/superkevin35/Desktop/PROJECT2/EduAIBackend
```

### 2.2 Create Environment File
```bash
cp .env.example .env
```

### 2.3 Edit `.env` with Your Credentials
```
MONGODB_URI=mongodb+srv://your_username:your_password@cluster.mongodb.net/eduai_tutor
JWT_SECRET=your_generated_jwt_secret_here
JWT_EXPIRY=7d
PORT=5000
NODE_ENV=development
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_API_URL=https://generativelanguage.googleapis.com/v1beta/models
```

### 2.4 Install Dependencies
```bash
npm install
```

### 2.5 Seed Sample Data (Optional)
```bash
node scripts/seedLessons.js
```

### 2.6 Start Backend Server
```bash
npm run dev
```

You should see:
```
EduAI Tutor backend running on port 5000
MongoDB connected
```

### 2.7 Test Backend
```bash
curl http://localhost:5000/api/health
# Should return: {"status":"OK","timestamp":"..."}
```

## 📱 Step 3: Android Setup

### 3.1 Open in Android Studio
```bash
# In Android Studio:
File → Open → Select EduAITutor directory
```

### 3.2 Update Backend URL
Edit: `app/src/main/java/com/eduai/tutor/di/NetworkModule.kt`

Line 16:
```kotlin
private const val BASE_URL = "http://192.168.1.100:5000/api/" // Update to your backend IP
```

**Note**: 
- For emulator: Use `10.0.2.2:5000` instead of localhost
- For real device: Use your computer's IP (find with `ipconfig` or `ifconfig`)

### 3.3 Gradle Sync
Android Studio will automatically sync Gradle files. If not:
- Click: `File → Sync Now`

### 3.4 Install Build Tools
Android Studio will prompt to install required SDKs. Accept all.

### 3.5 Build APK
```bash
./gradlew build
```

Or in Android Studio:
- `Build → Build Bundle(s)/APK(s) → Build APK(s)`

### 3.6 Run on Emulator
```bash
./gradlew installDebug
```

Or in Android Studio:
- Create/select emulator
- Click green Run button (▶️)

## ✅ Step 4: Testing

### Test Backend APIs
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","password":"test123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123"}'

# Get Lessons
curl -X GET http://localhost:5000/api/lessons
```

### Test Android App
1. Launch app
2. Register new account
3. Login
4. Browse lessons
5. Open compiler and run Python code
6. Ask AI mentor a question

## 🛠️ Configuration

### Changing Backend URL
**File**: `app/src/main/java/com/eduai/tutor/di/NetworkModule.kt`

```kotlin
private const val BASE_URL = "http://YOUR_IP:5000/api/"
```

### MongoDB Connection String
**File**: `.env` in EduAIBackend

```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/dbname
```

### API Rate Limiting
**File**: `server.js`

```javascript
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // requests
});
```

### AI Model Selection
**File**: `routes/ai.js`

Change `gemini-pro` to:
- `gemini-pro-vision` for vision models
- `gemini-2.0-flash` for faster responses

## 📦 Project Dependencies

### Android
- Kotlin stdlib
- Android Jetpack (Core, AppCompat, Lifecycle, Room, Navigation)
- Material Design 3
- Retrofit2 + OkHttp3
- Hilt DI
- Chaquopy (Python)
- WorkManager
- EncryptedSharedPreferences

### Backend
- Express.js
- Mongoose (MongoDB)
- JWT
- bcryptjs
- axios (HTTP client)
- express-validator
- cors
- helmet
- morgan
- rate-limit

## 🔍 Common Issues

### Issue: Backend won't start
**Solution**:
```bash
# Check Node version
node --version  # Should be 16+

# Kill process on port 5000
npx kill-port 5000

# Try again
npm run dev
```

### Issue: MongoDB connection error
**Solution**:
1. Check MongoDB Atlas IP whitelist includes your IP
2. Verify connection string format
3. Test connection in MongoDB Compass

### Issue: Android can't reach backend
**Solution**:
1. Ensure backend is running: `curl http://localhost:5000/api/health`
2. Check URL in `NetworkModule.kt`
3. For emulator: Use `10.0.2.2` instead of `localhost`
4. For device: Ensure same WiFi network

### Issue: Chaquopy build fails
**Solution**:
```bash
# In Android Studio:
Build → Clean Project
Build → Rebuild Project

# Or via terminal:
./gradlew clean build
```

### Issue: Gemini API errors
**Solution**:
1. Verify API key in `.env`
2. Check API is enabled in Google Cloud Console
3. Monitor API quota usage

## 📚 Project Structure Reference

```
PROJECT2/
├── README.md                 # Main documentation
├── SETUP_GUIDE.md           # This file
├── EduAITutor/              # Android app
│   └── app/src/main/java/com/eduai/tutor/
│       ├── activities/
│       ├── api/
│       ├── database/
│       ├── di/
│       ├── models/
│       ├── repository/
│       ├── utils/
│       └── viewmodels/
├── EduAIBackend/            # Node.js backend
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── scripts/
│   └── server.js
```

## 🎯 Next Steps

1. **Customize Lessons**: Add your own lessons in MongoDB
2. **Modify UI**: Update colors/layouts in `res/values/` and layouts
3. **Add More Courses**: Create new courseId entries
4. **Implement More Features**: Follow architecture pattern
5. **Deploy**: See main README.md for deployment

## 📞 Support

- **Android Issues**: Check Android Studio logs (Logcat)
- **Backend Issues**: Check terminal output and `node` error logs
- **Database Issues**: Use MongoDB Compass to inspect data
- **API Issues**: Use Postman or cURL to test endpoints

## ✨ Success Checklist

- [ ] Backend running on port 5000
- [ ] MongoDB connected
- [ ] Gemini API key configured
- [ ] Android project synced
- [ ] Backend URL updated in Android
- [ ] Backend tests passing
- [ ] App can register/login
- [ ] Sample lessons visible
- [ ] Python code executes
- [ ] AI mentor responds

---

**Ready to learn with AI!** 🚀
