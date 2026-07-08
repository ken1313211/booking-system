"use client";

import {
  User,
  createUserWithEmailAndPassword,
  getRedirectResult,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut
} from "firebase/auth";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import { auth, googleProvider, initializeAnalytics } from "@/lib/firebase";
import { ensureUserProfile, getUserProfile } from "@/lib/firestore";
import type { AppUser } from "@/lib/types";

type AuthContextValue = {
  firebaseUser: User | null;
  profile: AppUser | null;
  loading: boolean;
  profileError: string;
  register: (email: string, password: string, name: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState("");

  const loadProfile = useCallback(async (user: User | null) => {
    if (!user) {
      setProfile(null);
      setProfileError("");
      return;
    }
    try {
      const userProfile = await ensureUserProfile(user.uid, user.email, user.displayName);
      setProfile(userProfile);
      setProfileError("");
    } catch (error) {
      console.error("Could not load Firebase user profile", error);
      setProfileError(
        "Signed in, but Firestore blocked the profile record. Use /cms/setup or check Firestore rules."
      );
      setProfile({
        id: user.uid,
        email: user.email ?? "",
        displayName: user.displayName || user.email?.split("@")[0] || "Attendee",
        role: "attendee"
      });
    }
  }, []);

  useEffect(() => {
    initializeAnalytics();
    getRedirectResult(auth)
      .then((result) => {
        if (result?.user) return loadProfile(result.user);
        return null;
      })
      .catch((error) => console.error("Google redirect sign-in failed", error));

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      try {
        await loadProfile(user);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [loadProfile]);

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) return;
    const nextProfile = await getUserProfile(auth.currentUser.uid);
    setProfile(nextProfile);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      firebaseUser,
      profile,
      loading,
      profileError,
      async register(email, password, name) {
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        await ensureUserProfile(credential.user.uid, email, name);
        await loadProfile(credential.user);
      },
      async login(email, password) {
        const credential = await signInWithEmailAndPassword(auth, email, password);
        await loadProfile(credential.user);
      },
      async loginWithGoogle() {
        try {
          const credential = await signInWithPopup(auth, googleProvider);
          await loadProfile(credential.user);
        } catch (error) {
          const code = (error as { code?: string }).code ?? "";
          if (
            code.includes("popup-blocked") ||
            code.includes("popup-closed-by-user") ||
            code.includes("operation-not-supported-in-this-environment")
          ) {
            await signInWithRedirect(auth, googleProvider);
            return;
          }
          throw error;
        }
      },
      async resetPassword(email) {
        await sendPasswordResetEmail(auth, email);
      },
      async logout() {
        await signOut(auth);
        setFirebaseUser(null);
        setProfile(null);
      },
      refreshProfile
    }),
    [firebaseUser, loading, loadProfile, profile, profileError, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider");
  return value;
}
