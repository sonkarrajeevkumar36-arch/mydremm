"use client";

import React, { createContext, useState, useEffect, ReactNode } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import type { AppUser, UserRole } from "@/lib/types";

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
  const [clientSide, setClientSide] = useState(false);

  useEffect(() => {
    setClientSide(true);
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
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

  if (loading && clientSide) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="flex flex-col items-center gap-4">
          <p className="text-muted-foreground">Loading ZypMart...</p>
        </div>
      </div>
    );
  }
  
  if (!clientSide) {
    return null;
  }

  return (
    <AuthContext.Provider value={{ user, appUser, role, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
