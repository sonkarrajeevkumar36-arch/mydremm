"use client";

import React, { createContext, useState, useEffect, ReactNode } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import type { AppUser, UserRole } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

interface AuthContextType {
  user: User | null;
  appUser: AppUser | null;
  role: UserRole | null;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [appUser, setAppUser] = useState<AppUser | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setLoading(true);
      setUser(user);
      if (user) {
        try {
          const userDocRef = doc(db, "users", user.uid);
          const userDoc = await getDoc(userDocRef);
          if (userDoc.exists()) {
            const userData = userDoc.data() as AppUser;
            setAppUser(userData);
            setRole(userData.role);
          } else {
            setRole(null);
            setAppUser(null);
          }
        } catch (error) {
          console.error("Error fetching user role:", error);
          setRole(null);
          setAppUser(null);
        }
      } else {
        setRole(null);
        setAppUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="flex flex-col items-center gap-4">
           <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-12 w-12 text-primary"
            >
              <path d="M21 10a8.5 8.5 0 0 0-17 0" />
              <path d="M6.3 15.3A7.5 7.5 0 0 0 12 18a7.5 7.5 0 0 0 5.7-2.7" />
              <path d="M21 10c0 4.2-2.8 7.5-6.3 9" />
              <path d="M3 10c0 4.2 2.8 7.5 6.3 9" />
              <path d="M12 2v2" />
              <path d="M12 18v2" />
            </svg>
          <p className="text-muted-foreground">Loading ZypMart...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, appUser, role, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
