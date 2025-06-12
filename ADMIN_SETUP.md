# Admin Setup Guide

## Quick Start for Admin Users

### 1. Firebase Setup Required

Before using the admin dashboard, you need to:

1. **Set up Firebase credentials** in your `.env` file (see FIREBASE_SETUP.md)
2. **Create your first admin user** in Firebase Console

### 2. Create Your First Admin Account

#### Option A: Firebase Console (Recommended)

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Open your project
3. Go to **Authentication** → **Users**
4. Click "Add user"
5. Enter your admin email and password
6. Note the **User UID** that gets generated

#### Option B: Use the Login Page

1. Go to your app's login page
2. Click "Register" tab
3. Create account with role "Administrator"
4. This will automatically create the user in Firebase

### 3. Set Admin Role in Firestore

1. Go to **Firestore Database** in Firebase Console
2. Find the `users` collection
3. Find your user document (using the UID from step 2)
4. Edit the document and set:
   ```
   role: "admin"
   ```

### 4. Firebase Security Rules

Make sure you've applied the security rules from `FIREBASE_SETUP.md`. Without proper security rules, you'll get permission errors.

### 5. First Login

1. Use your admin email and password to log in
2. You should be redirected to the admin dashboard
3. You can now:
   - View real statistics from your Firebase database
   - Manage users, doctors, and patients
   - All data is pulled from Firebase collections

## Troubleshooting

### "Permission Denied" Errors

- Check that Firebase security rules are properly configured
- Verify your user has `role: "admin"` in Firestore
- Ensure you're logged in with the correct account

### "Wrong number of patients/doctors" in Dashboard

- The dashboard shows real data from Firebase
- If you see 0 values, it means you haven't added any users yet
- Use the management pages to add doctors and patients

### "No appointments" in Dashboard

- Appointments will show once they're created through the booking system
- Use the appointment management to create test appointments

## Next Steps

1. **Add Doctors**: Go to Admin → Doctor Management → Add Doctor
2. **Add Patients**: Go to Admin → Patient Management → Add Patient
3. **Create Appointments**: Go to Admin → Appointments → Add Appointment
4. **Set Up Departments**: Go to Admin → Department Management

The system will automatically calculate statistics as you add real data!
