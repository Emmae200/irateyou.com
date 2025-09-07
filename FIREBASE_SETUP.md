# 🔥 Firebase Setup Guide for iRateYou

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project"
3. Enter project name: `irateyou-ratings` (or your preferred name)
4. Enable Google Analytics (optional)
5. Click "Create project"

## Step 2: Enable Firestore Database

1. In your Firebase project, go to "Firestore Database"
2. Click "Create database"
3. Choose "Start in test mode" (for development)
4. Select a location (choose closest to your users)
5. Click "Done"

## Step 3: Get Firebase Configuration

1. Go to Project Settings (gear icon)
2. Scroll down to "Your apps" section
3. Click "Web" icon (`</>`)
4. Enter app nickname: `iRateYou Web App`
5. Click "Register app"
6. Copy the `firebaseConfig` object

## Step 4: Update Configuration

Replace the placeholder config in `firebase-config.js`:

```javascript
const firebaseConfig = {
  apiKey: "your-actual-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-actual-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-actual-app-id"
};
```

## Step 5: Set Up Firestore Security Rules

In Firestore Database → Rules, replace with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow read access to public ratings
    match /publicRatings/{document} {
      allow read: if true;
      allow write: if true; // For development - restrict in production
    }
    
    // Allow read/write access to user ratings
    match /userRatings/{document} {
      allow read, write: if true; // For development - restrict in production
    }
  }
}
```

## Step 6: Install Firebase SDK

You have two options:

### Option A: CDN (Easiest)
Add to your HTML files:
```html
<script type="module">
  import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
  import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';
</script>
```

### Option B: NPM (Recommended for production)
```bash
npm install firebase
```

## Step 7: Test the Setup

1. Open your website
2. Try rating someone with a username
3. Check Firestore Database to see if the rating appears
4. Try searching for the username on the search page

## 🔒 Production Security Rules

For production, update Firestore rules to:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Public ratings - anyone can read, but rate limiting should be implemented
    match /publicRatings/{document} {
      allow read: if true;
      allow create: if request.auth == null; // Allow anonymous creation
      allow update, delete: if resource.data.raterId == request.auth.uid;
    }
  }
}
```

## 📊 Database Structure

Your Firestore will have these collections:

### `publicRatings`
```javascript
{
  username: "jane_doe",
  rating: 7.8,
  category: "Very Good",
  raterId: "anonymous_abc123",
  date: "2023-12-21T10:30:00Z",
  answers: { /* question responses */ },
  preferences: { /* rater preferences */ },
  isPublic: true
}
```

## 🚀 Features Enabled

✅ **Public Rating Search** - Anyone can search for ratings by username  
✅ **Anonymous Ratings** - No user accounts required  
✅ **Rating Replacement** - New ratings replace old ones for same user/username  
✅ **User Deletion** - Users can delete their own ratings  
✅ **Statistics** - Average, total, highest, lowest ratings  
✅ **Mobile Responsive** - Works on all devices  

## 🔧 Troubleshooting

### Common Issues:

1. **"Firebase not available"** - Check your config and internet connection
2. **"Permission denied"** - Update Firestore security rules
3. **"Module not found"** - Ensure Firebase SDK is properly imported
4. **Ratings not saving** - Check browser console for errors

### Debug Mode:
Open browser console to see Firebase logs and errors.

## 📈 Analytics (Optional)

To track usage:
1. Enable Google Analytics in Firebase
2. Add tracking code to your HTML files
3. Monitor user engagement and popular usernames

## 🔄 Backup Strategy

1. Export Firestore data regularly
2. Set up automated backups
3. Monitor database usage and costs

---

**Need Help?** Check the [Firebase Documentation](https://firebase.google.com/docs) or create an issue in your project repository.

