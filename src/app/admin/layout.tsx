import React from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { AppUser } from "@/lib/types";
import { redirect } from "next/navigation";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

async function getAdminUser() {
  return new Promise<AppUser | null>((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      unsubscribe();
      if (user) {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists() && userDoc.data().role === "admin") {
          resolve(userDoc.data() as AppUser);
        } else {
          resolve(null);
        }
      } else {
        resolve(null);
      }
    });
  });
}

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const adminUser = await getAdminUser();

  if (!adminUser) {
    redirect("/login");
  }

  return (
    <SidebarProvider>
        <AdminSidebar user={adminUser} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </SidebarProvider>
  );
}
