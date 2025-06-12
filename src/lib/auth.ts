import {
  User as FirebaseUser,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  updatePassword,
  updateProfile,
  deleteUser,
} from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  Timestamp,
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { auth, db } from "./firebase";
import { User, UserRole } from "@/types";

export interface AuthError {
  code: string;
  message: string;
}

export class AuthService {
  // Create user account
  static async createUser(
    email: string,
    password: string,
    userData: {
      displayName: string;
      role: UserRole;
      [key: string]: any;
    },
  ): Promise<User> {
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );
      const user = userCredential.user;

      // Update Firebase Auth profile
      await updateProfile(user, {
        displayName: userData.displayName,
      });

      // Create Firestore user document
      const userDoc: User = {
        uid: user.uid,
        email: user.email!,
        displayName: userData.displayName,
        role: userData.role,
        createdAt: new Date(),
        updatedAt: new Date(),
        ...userData,
      };

      await setDoc(doc(db, "users", user.uid), {
        ...userDoc,
        createdAt: Timestamp.fromDate(userDoc.createdAt),
        updatedAt: Timestamp.fromDate(userDoc.updatedAt),
      });

      return userDoc;
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  // Sign in user
  static async signIn(email: string, password: string): Promise<User> {
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password,
      );
      const userData = await this.getUserData(userCredential.user.uid);

      if (!userData) {
        throw new Error("User data not found");
      }

      // Update last login
      await updateDoc(doc(db, "users", userCredential.user.uid), {
        lastLogin: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });

      return userData;
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  // Sign in with Google
  static async signInWithGoogle(): Promise<User> {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);

      let userData = await this.getUserData(result.user.uid);

      if (!userData) {
        // Create new user record for Google sign-in
        userData = {
          uid: result.user.uid,
          email: result.user.email!,
          displayName: result.user.displayName || "",
          role: "patient", // Default role for Google sign-in
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        await setDoc(doc(db, "users", result.user.uid), {
          ...userData,
          createdAt: Timestamp.fromDate(userData.createdAt),
          updatedAt: Timestamp.fromDate(userData.updatedAt),
        });
      }

      // Update last login
      await updateDoc(doc(db, "users", result.user.uid), {
        lastLogin: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });

      return userData;
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  // Sign out
  static async signOut(): Promise<void> {
    try {
      await signOut(auth);
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  // Get user data from Firestore
  static async getUserData(uid: string): Promise<User | null> {
    try {
      const userDoc = await getDoc(doc(db, "users", uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        return {
          ...data,
          uid: userDoc.id,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
        } as User;
      }
      return null;
    } catch (error) {
      console.error("Error fetching user data:", error);
      return null;
    }
  }

  // Update user profile
  static async updateUserProfile(
    uid: string,
    updates: Partial<User>,
  ): Promise<void> {
    try {
      await updateDoc(doc(db, "users", uid), {
        ...updates,
        updatedAt: Timestamp.now(),
      });

      // Update Firebase Auth profile if displayName is changed
      if (updates.displayName && auth.currentUser) {
        await updateProfile(auth.currentUser, {
          displayName: updates.displayName,
        });
      }
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  // Send password reset email
  static async sendPasswordReset(email: string): Promise<void> {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  // Update password
  static async updatePassword(newPassword: string): Promise<void> {
    try {
      if (!auth.currentUser) {
        throw new Error("No authenticated user");
      }
      await updatePassword(auth.currentUser, newPassword);
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  // Delete user account
  static async deleteUserAccount(uid: string): Promise<void> {
    try {
      // Delete Firestore document
      await deleteDoc(doc(db, "users", uid));

      // Delete Firebase Auth user (only if current user)
      if (auth.currentUser && auth.currentUser.uid === uid) {
        await deleteUser(auth.currentUser);
      }
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  // Get users by role
  static async getUsersByRole(role: UserRole): Promise<User[]> {
    try {
      const usersQuery = query(
        collection(db, "users"),
        where("role", "==", role),
      );
      const snapshot = await getDocs(usersQuery);

      return snapshot.docs.map((doc) => ({
        ...doc.data(),
        uid: doc.id,
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as User[];
    } catch (error) {
      console.error("Error fetching users by role:", error);
      return [];
    }
  }

  // Check if email exists
  static async emailExists(email: string): Promise<boolean> {
    try {
      const usersQuery = query(
        collection(db, "users"),
        where("email", "==", email),
      );
      const snapshot = await getDocs(usersQuery);
      return !snapshot.empty;
    } catch (error) {
      console.error("Error checking email:", error);
      return false;
    }
  }

  // Auth state listener
  static onAuthStateChanged(callback: (user: User | null) => void) {
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userData = await this.getUserData(firebaseUser.uid);
        callback(userData);
      } else {
        callback(null);
      }
    });
  }

  // Handle authentication errors
  private static handleAuthError(error: any): AuthError {
    const authError: AuthError = {
      code: error.code || "unknown",
      message: error.message || "An unknown error occurred",
    };

    // Custom error messages for better UX
    switch (error.code) {
      case "auth/user-not-found":
        authError.message = "No account found with this email address.";
        break;
      case "auth/wrong-password":
        authError.message = "Incorrect password. Please try again.";
        break;
      case "auth/email-already-in-use":
        authError.message = "An account with this email already exists.";
        break;
      case "auth/weak-password":
        authError.message = "Password must be at least 6 characters long.";
        break;
      case "auth/invalid-email":
        authError.message = "Please enter a valid email address.";
        break;
      case "auth/network-request-failed":
        authError.message = "Network error. Please check your connection.";
        break;
      case "auth/too-many-requests":
        authError.message = "Too many failed attempts. Please try again later.";
        break;
      default:
        // Keep original message for unknown errors
        break;
    }

    return authError;
  }
}

export default AuthService;
