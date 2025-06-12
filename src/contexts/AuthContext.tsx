import React, { createContext, useContext, useEffect, useState } from "react";
import {
  User as FirebaseUser,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { doc, getDoc, setDoc, Timestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { User, UserRole } from "@/types";

interface AuthContextType {
  currentUser: User | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    role: UserRole,
    additionalData?: any,
  ) => Promise<void>;
  logout: () => Promise<void>;
  loginWithGoogle: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUserData = async (
    firebaseUser: FirebaseUser,
  ): Promise<User | null> => {
    try {
      const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data();
        return {
          uid: firebaseUser.uid,
          email: firebaseUser.email!,
          displayName: firebaseUser.displayName || userData.displayName,
          role: userData.role,
          createdAt: userData.createdAt?.toDate() || new Date(),
          updatedAt: userData.updatedAt?.toDate() || new Date(),
        };
      }
      return null;
    } catch (error) {
      console.error("Error fetching user data:", error);
      return null;
    }
  };

  const login = async (email: string, password: string): Promise<void> => {
    try {
      // For demo/development, allow demo accounts without real Firebase
      if (
        import.meta.env.DEV &&
        (email === "admin@demo.com" ||
          email === "doctor@demo.com" ||
          email === "patient@demo.com")
      ) {
        // Create mock user for demo
        const mockRole = email.includes("admin")
          ? "admin"
          : email.includes("doctor")
            ? "doctor"
            : "patient";

        const mockUser: User = {
          uid: `demo-${mockRole}`,
          email: email,
          displayName: `Demo ${mockRole.charAt(0).toUpperCase() + mockRole.slice(1)}`,
          role: mockRole as UserRole,
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        setCurrentUser(mockUser);
        return;
      }

      const result = await signInWithEmailAndPassword(auth, email, password);
      const userData = await fetchUserData(result.user);
      if (!userData) {
        throw new Error("User data not found");
      }
      setCurrentUser(userData);
    } catch (error) {
      throw error;
    }
  };

  const register = async (
    email: string,
    password: string,
    role: UserRole,
    additionalData?: any,
  ): Promise<void> => {
    try {
      // For demo/development mode, create mock user
      if (import.meta.env.DEV) {
        const mockUser: User = {
          uid: `demo-${Date.now()}`,
          email: email,
          displayName: additionalData?.displayName || "Demo User",
          role,
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        setCurrentUser(mockUser);
        return;
      }

      const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );
      const userData: User = {
        uid: result.user.uid,
        email: result.user.email!,
        displayName: additionalData?.displayName || "",
        role,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await setDoc(doc(db, "users", result.user.uid), {
        ...userData,
        ...additionalData,
        createdAt: Timestamp.fromDate(userData.createdAt),
        updatedAt: Timestamp.fromDate(userData.updatedAt),
      });

      setCurrentUser(userData);
    } catch (error) {
      throw error;
    }
  };

  const loginWithGoogle = async (): Promise<void> => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);

      // Check if user already exists
      let userData = await fetchUserData(result.user);

      if (!userData) {
        // New user, create with default patient role
        userData = {
          uid: result.user.uid,
          email: result.user.email!,
          displayName: result.user.displayName || "",
          role: "patient",
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        await setDoc(doc(db, "users", result.user.uid), {
          ...userData,
          createdAt: Timestamp.fromDate(userData.createdAt),
          updatedAt: Timestamp.fromDate(userData.updatedAt),
        });
      }

      setCurrentUser(userData);
    } catch (error) {
      throw error;
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await signOut(auth);
      setCurrentUser(null);
      setFirebaseUser(null);
    } catch (error) {
      throw error;
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true);
      setFirebaseUser(firebaseUser);

      if (firebaseUser) {
        const userData = await fetchUserData(firebaseUser);
        setCurrentUser(userData);
      } else {
        setCurrentUser(null);
      }

      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value: AuthContextType = {
    currentUser,
    firebaseUser,
    loading,
    login,
    register,
    logout,
    loginWithGoogle,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
