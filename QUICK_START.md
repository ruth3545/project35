# EduAI Tutor - Quick Start Checklist

## Before You Begin
- [ ] Install Android Studio (latest)
- [ ] Install Node.js 16+
- [ ] Sign up for MongoDB Atlas (free tier)
- [ ] Get Gemini API key from Google AI Studio
- [ ] Java Development Kit 1.8+

---

## Phase 1: Backend Setup (10 minutes)

### 1.1 Install Dependencies
```bash
cd EduAIBackend
npm install
```

### 1.2 Configure Environment
```bash
cp .env.example .env
# Edit .env with your credentials:
# - MONGODB_URI=your_mongodb_connection_string
# - GEMINI_API_KEY=your_gemini_api_key
# - JWT_SECRET=your_secret_key
```

### 1.3 Seed Sample Data
```bash
node scripts/seedLessons.js
```

### 1.4 Start Backend Server
```bash
npm run dev
# Server runs on http://localhost:5000
```

**✅ Backend ready**

---

## Phase 2: Android Setup (15 minutes)

### 2.1 Open Project in Android Studio
```bash
# Open EduAITutor folder as Android project
```

### 2.2 Update Backend URL
**File**: `app/src/main/java/com/eduai/tutor/di/NetworkModule.kt`

```kotlin
// Change line 16 from:
private const val BASE_URL = "http://10.0.2.2:5000/"  // For emulator
// To your backend URL
```

**For different scenarios:**
- **Android Emulator**: `http://10.0.2.2:5000/`
- **Physical Device (same WiFi)**: `http://<your-computer-ip>:5000/`
- **Production**: `https://your-deployed-backend.com/`

### 2.3 Configure Gemini API
**File**: `app/src/main/res/values/strings.xml`

```xml
<!-- Already configured for backend proxy -->
<!-- Backend handles Gemini API securely -->
```

### 2.4 Build Project
```bash
# Android Studio: Build → Make Project
# Or command line:
./gradlew build
```

### 2.5 Run App
```bash
# Android Studio: Run → Run 'app'
# Or command line:
./gradlew installDebug
```

**✅ App running**

---

## Phase 3: Test Features (20 minutes)

### 3.1 Authentication
- [ ] Open app
- [ ] Click "Register"
- [ ] Enter test account details
- [ ] Successfully register
- [ ] Login with new account
- [ ] Verify token stored securely

### 3.2 Home Screen
- [ ] See course cards (Python, Cybersecurity, HTML/CSS)
- [ ] Verify offline indicator shows when online
- [ ] See "Downloaded Lessons" section

### 3.3 Lesson Screen
- [ ] Select a course
- [ ] Select a lesson
- [ ] See lesson content
- [ ] View code examples
- [ ] See exercises

### 3.4 Python Compiler
- [ ] Click "Python Compiler"
- [ ] Enter Python code:
```python
print("Hello EduAI")
for i in range(1, 5):
    print(f"Count: {i}")
```
- [ ] Click "Run"
- [ ] See output in console

### 3.5 AI Mentor
- [ ] Click "Ask AI Mentor" on lesson
- [ ] Ask a question about the lesson
- [ ] Receive AI response
- [ ] Ask second question
- [ ] Ask third question (should show premium popup)
- [ ] See premium upgrade options

### 3.6 Download Lesson
- [ ] Click "Download Lesson"
- [ ] Enable airplane mode
- [ ] Open previously downloaded lesson
- [ ] Verify it loads from offline cache

**✅ All features tested**

---

## Phase 4: Backend API Testing (10 minutes)

### 4.1 Test Authentication
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "Test@123"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test@123"
  }'
```

### 4.2 Test Lessons API
```bash
curl http://localhost:5000/api/lessons
```

### 4.3 Test AI API
```bash
curl -X POST http://localhost:5000/api/ai/ask \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "question": "Explain Python loops",
    "context": {
      "userId": "user123",
      "course": "Python Basics",
      "lessonTitle": "Loops"
    }
  }'
```

**✅ APIs working**

---

## Phase 5: Customization (Optional)

### 5.1 Add Custom Courses
**File**: `EduAIBackend/scripts/seedLessons.js`

```javascript
// Add new lessons to the array
const lessons = [
  {
    title: "Your Lesson",
    courseId: "new-course",
    // ... add lesson details
  }
];
```

Then run: `node scripts/seedLessons.js`

### 5.2 Customize UI Theme
**File**: `app/src/main/res/values/colors.xml`

```xml
<!-- Change primary color -->
<color name="primary">#YOUR_COLOR</color>
<!-- Change secondary color -->
<color name="secondary">#YOUR_COLOR</color>
```

### 5.3 Change App Name
**File**: `app/src/main/res/values/strings.xml`

```xml
<string name="app_name">Your App Name</string>
```

### 5.4 Configure Subscription Plans
**File**: `EduAIBackend/routes/subscription.js`

```javascript
// Update pricing and features
const plans = {
  free: { price: 0, features: [...] },
  monthly: { price: 4.99, features: [...] },
  yearly: { price: 39.99, features: [...] }
};
```

---

## Deployment Guide

### Deploy Backend to Heroku
```bash
cd EduAIBackend
heroku create your-app-name
git push heroku main
heroku config:set MONGODB_URI=your_uri
heroku config:set GEMINI_API_KEY=your_key
```

### Build Android Release APK
```bash
./gradlew assembleRelease
# APK location: EduAITutor/app/build/outputs/apk/release/
```

### Upload to Google Play
1. Create Google Play account ($25 one-time)
2. Create app listing
3. Build signed APK
4. Upload APK
5. Fill store listing details
6. Submit for review

---

## Common Issues & Solutions

### Issue: Backend connection failed
**Solution**: 
- Verify backend running: `http://localhost:5000/api/lessons`
- Update BASE_URL in NetworkModule.kt
- Check firewall/antivirus blocking port 5000

### Issue: MongoDB connection error
**Solution**:
- Verify MONGODB_URI in .env
- Whitelist your IP in MongoDB Atlas
- Ensure MongoDB user has correct permissions

### Issue: Android emulator can't reach backend
**Solution**:
- Use `10.0.2.2:5000` instead of `localhost:5000`
- Or use your computer's local IP address

### Issue: Gemini API errors
**Solution**:
- Verify API key valid in Google AI Studio
- Check API quota limits
- Ensure Gemini API enabled in Google Cloud Console

### Issue: APK too large
**Solution**:
- Enable ProGuard in build.gradle.kts
- Use App Bundle instead of APK
- Remove unused dependencies

---

## Performance Tips

### Optimize Android App
- Use ProGuard for production builds
- Lazy load lessons on demand
- Compress images before adding
- Test on low-end device (API 24)

### Optimize Backend
- Add MongoDB indexes on frequent queries
- Enable response compression
- Use pagination for lesson lists
- Implement caching with Redis (optional)

### Optimize Network
- Use delta sync (only changed data)
- Batch API calls
- Implement offline queue
- Use appropriate retry logic

---

## Security Checklist

### Before Production
- [ ] Change JWT_SECRET in .env
- [ ] Enable HTTPS on backend
- [ ] Use environment variables for all secrets
- [ ] Enable MongoDB IP whitelist
- [ ] Test input validation
- [ ] Enable CORS properly
- [ ] Configure rate limiting
- [ ] Add API key authentication if needed
- [ ] Test on real device (not just emulator)
- [ ] Review security headers

---

## Documentation
- **Full Setup**: See `SETUP_GUIDE.md`
- **Architecture**: See `ARCHITECTURE.md`
- **API Docs**: See `EduAIBackend/API_DOCUMENTATION.md`
- **Project Overview**: See `IMPLEMENTATION_SUMMARY.md`

---

## Support

For issues:
1. Check documentation files
2. Review SETUP_GUIDE.md troubleshooting
3. Check Firebase/backend logs
4. Enable debug logging in app

---

## Success! 🎉

If you've completed all phases:
- ✅ Backend running
- ✅ Android app installed
- ✅ All features tested
- ✅ Database seeded with lessons
- ✅ AI mentor responding
- ✅ Offline access working
- ✅ Premium popup showing

**You have a fully functional EduAI Tutor app!**

Next: Customize lessons, add more courses, deploy to production.

---

**Need help?** Check the documentation or review code comments in source files.

**Ready to expand?** Add new features following the same patterns used in existing code.

**Questions?** Review ARCHITECTURE.md for design decisions.

