# Firebase Setup Guide for MediCare HMS

This guide will help you set up Firebase for your Hospital Management System.

## 📋 Prerequisites

- A Google account
- Node.js and npm installed
- Access to the Firebase Console

## 🚀 Firebase Project Setup

### 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project"
3. Enter project name: `medicare-hms` (or your preferred name)
4. Enable Google Analytics (optional)
5. Click "Create project"

### 2. Enable Authentication

1. In Firebase Console, go to **Authentication** → **Sign-in method**
2. Enable the following providers:
   - **Email/Password**: Enable this provider
   - **Google** (optional): Enable for social login

### 3. Create Firestore Database

1. Go to **Firestore Database** → **Create database**
2. Choose **Start in production mode**
3. Select your preferred location
4. Click "Done"

### 4. Set up Firestore Security Rules

Replace the default rules with these comprehensive security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Helper function to check if user is authenticated
    function isAuthenticated() {
      return request.auth != null;
    }

    // Helper function to get user data
    function getUserData() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid)).data;
    }

    // Helper function to check user role
    function hasRole(role) {
      return isAuthenticated() && getUserData().role == role;
    }

    // Users collection - users can read/write their own data, admins can read all
    match /users/{userId} {
      allow read, write: if isAuthenticated() && request.auth.uid == userId;
      allow read: if hasRole('admin');
      allow create: if hasRole('admin'); // Only admins can create user accounts
    }

    // Messages collection - users can read/write messages they're part of
    match /messages/{messageId} {
      allow read, write: if isAuthenticated() &&
        request.auth.uid in resource.data.participants;
      allow create: if isAuthenticated() &&
        request.auth.uid in request.resource.data.participants;
    }

    // Appointments collection
    match /appointments/{appointmentId} {
      allow read, write: if isAuthenticated() && (
        request.auth.uid == resource.data.patientId ||
        request.auth.uid == resource.data.doctorId ||
        hasRole('admin')
      );
      allow create: if isAuthenticated();
    }

    // Medical records collection
    match /medical-records/{recordId} {
      allow read, write: if isAuthenticated() && (
        request.auth.uid == resource.data.patientId ||
        request.auth.uid == resource.data.doctorId ||
        hasRole('admin')
      );
      allow create: if hasRole('doctor') || hasRole('admin');
    }

    // Time slots collection (for doctor schedules)
    match /timeSlots/{slotId} {
      allow read: if isAuthenticated();
      allow write: if isAuthenticated() && (
        request.auth.uid == resource.data.doctorId ||
        hasRole('admin')
      );
      allow create: if hasRole('doctor') || hasRole('admin');
    }

    // Schedules collection (doctor working hours)
    match /schedules/{scheduleId} {
      allow read: if isAuthenticated();
      allow write: if isAuthenticated() && (
        request.auth.uid == resource.data.doctorId ||
        hasRole('admin')
      );
      allow create: if hasRole('doctor') || hasRole('admin');
    }

    // Departments collection
    match /departments/{departmentId} {
      allow read: if isAuthenticated();
      allow write: if hasRole('admin');
    }

    // Prescriptions collection
    match /prescriptions/{prescriptionId} {
      allow read: if isAuthenticated() && (
        request.auth.uid == resource.data.patientId ||
        request.auth.uid == resource.data.doctorId ||
        hasRole('admin')
      );
      allow write: if hasRole('doctor') || hasRole('admin');
    }
  }
}
```

### 5. Get Firebase Configuration

1. Go to **Project Settings** (gear icon)
2. Scroll down to "Your apps"
3. Click the web icon `</>`
4. Register your app with a nickname: `medicare-hms-web`
5. Copy the `firebaseConfig` object

## ⚙️ Environment Configuration

### 1. Update .env file

Replace the contents of your `.env` file with your actual Firebase credentials:

```bash
# Firebase Configuration
VITE_FIREBASE_API_KEY=your-api-key-here
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id

# Set to false for production
VITE_USE_FIREBASE_EMULATOR=false
```

### 2. Example with real values:

```bash
# Firebase Configuration
VITE_FIREBASE_API_KEY=AIzaSyBxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
VITE_FIREBASE_AUTH_DOMAIN=medicare-hms-12345.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=medicare-hms-12345
VITE_FIREBASE_STORAGE_BUCKET=medicare-hms-12345.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
VITE_FIREBASE_APP_ID=1:123456789012:web:abcdef123456789abcdef

# Set to false for production
VITE_USE_FIREBASE_EMULATOR=false
```

## 👥 Initial User Setup

### 1. Create Admin User

Since user registration is now restricted, you'll need to create the first admin user manually:

1. Go to **Authentication** → **Users** in Firebase Console
2. Click "Add user"
3. Enter email: `admin@yourhospital.com`
4. Enter a secure password
5. Click "Add user"

### 2. Add User Role in Firestore

1. Go to **Firestore Database**
2. Click "Start collection"
3. Collection ID: `users`
4. Document ID: `[use the UID from the user you just created]`
5. Add these fields:
   ```
   uid: [user-uid]
   email: admin@yourhospital.com
   displayName: Hospital Administrator
   role: admin
   createdAt: [current timestamp]
   updatedAt: [current timestamp]
   ```

## 🧪 Testing the Setup

### 1. Start your application:

```bash
npm run dev
```

### 2. Test login with your admin account

### 3. Create doctor and patient accounts using the admin panel

## 🔒 Security Best Practices

### 1. API Key Security

- Your Firebase API key is safe to expose in client-side code
- Firebase uses security rules to protect your data, not API key restrictions

### 2. Environment Variables

- Never commit your `.env` file to version control
- Use different Firebase projects for development, staging, and production

### 3. Regular Security Reviews

- Review your Firestore security rules regularly
- Monitor authentication logs in Firebase Console

## 📊 Firebase Services Used

| Service                | Purpose                                                |
| ---------------------- | ------------------------------------------------------ |
| **Authentication**     | User login/registration with email/password and Google |
| **Firestore**          | Real-time database for all application data            |
| **Security Rules**     | Protect data access based on user roles                |
| **Hosting** (optional) | Deploy your application                                |

## 🚀 Deployment

### Option 1: Firebase Hosting

1. Install Firebase CLI:

   ```bash
   npm install -g firebase-tools
   ```

2. Login to Firebase:

   ```bash
   firebase login
   ```

3. Initialize Firebase in your project:

   ```bash
   firebase init hosting
   ```

4. Build and deploy:
   ```bash
   npm run build
   firebase deploy
   ```

### Option 2: Other Hosting Platforms

You can deploy to Vercel, Netlify, or any other platform. Just make sure to:

1. Set your environment variables in the hosting platform
2. Build the project: `npm run build`
3. Deploy the `dist` folder

## 🎯 Available Features

✅ **Complete Authentication System**

- Email/password login
- Google Sign-in
- Role-based access control (Admin, Doctor, Patient)

✅ **Admin Features**

- User management (CRUD)
- Doctor management (CRUD)
- Patient management (CRUD)
- Department management
- Appointment oversight
- Reports and analytics
- Real-time messaging with doctors

✅ **Doctor Features**

- Personal dashboard
- Schedule management
- Appointment management
- Patient records access
- Medical records management
- Real-time messaging with patients

✅ **Patient Features**

- Personal dashboard
- Appointment booking
- Medical history viewing
- Prescription management
- Real-time messaging with doctors

✅ **Real-time Features**

- Live messaging between users
- Real-time notifications
- Live appointment updates

## 🆘 Troubleshooting

### Common Issues:

1. **"Firebase API key invalid"**

   - Check your `.env` file values
   - Ensure no extra spaces or quotes

2. **"Permission denied"**

   - Check Firestore security rules
   - Verify user role in Firestore

3. **"User data not found"**
   - Ensure user document exists in `users` collection
   - Check that `role` field is set correctly

### Support

If you encounter issues:

1. Check the browser console for error messages
2. Verify your Firebase configuration
3. Test authentication in Firebase Console
4. Review Firestore security rules

## 🎉 You're Ready!

Your Hospital Management System is now fully configured with Firebase! You can start using all the features including user management, appointments, medical records, and real-time messaging.

---

**Note**: This setup provides a production-ready Firebase configuration with proper security rules and role-based access control.
