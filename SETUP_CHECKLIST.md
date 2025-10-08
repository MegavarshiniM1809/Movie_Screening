# Setup Checklist

Before running the app, ensure these steps are completed:

## 1. Environment Files
```powershell
# From d:\movie_screening directory
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
```

## 2. MongoDB
Ensure MongoDB is running:
- **Local MongoDB**: Start with `mongod` or ensure the service is running
- **MongoDB Atlas**: Update `MONGODB_URI` in `server\.env` with your Atlas connection string

Test connection:
```powershell
# If using local MongoDB
mongo --eval "db.version()"
```

## 3. Install Dependencies
```powershell
# Server
cd server
npm install

# Client (in new terminal)
cd client
npm install
```

## 4. Start Backend
```powershell
cd server
npm run dev
```

**Expected output:**
```
Server listening on http://localhost:5000
```

**If you see MongoDB connection error:**
- Check if MongoDB is running
- Verify `MONGODB_URI` in `server\.env`

## 5. Start Frontend
```powershell
# In a new terminal
cd client
npm run dev
```

**Expected output:**
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
```

## 6. Test the App

1. Open http://localhost:5173
2. Go to `/login`
3. Click "Need an account? Register"
4. Fill in:
   - Email: admin@test.com
   - Password: admin123
   - Role: Admin
5. Click Register

**If you get "Cannot connect to server":**
- Check that backend is running on http://localhost:5000
- Test: Open http://localhost:5000/api/health in browser (should show `{"status":"ok"}`)

**If you get "Authentication failed":**
- Open browser DevTools (F12) → Console tab
- Look for error messages
- Check server terminal for error logs

## Common Issues

### "Cannot connect to server"
- Backend not running → Run `npm run dev` in `server/` directory
- Wrong port → Check `VITE_API_URL` in `client\.env` matches server port

### "Failed to connect to MongoDB"
- MongoDB not running → Start MongoDB service
- Wrong URI → Check `MONGODB_URI` in `server\.env`

### "Email already registered"
- User already exists → Try different email or login instead

### Port already in use
- Backend: Change `PORT` in `server\.env`
- Frontend: Change port in `client\vite.config.js`
