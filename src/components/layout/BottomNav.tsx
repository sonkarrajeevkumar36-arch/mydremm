"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ListOrdered, User as UserIcon, ShoppingBasket, Tags } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/categories", label: "Categories", icon: Tags },
  { href: "/orders", label: "Orders", icon: ListOrdered },
  { href: "/profile", label: "Profile", icon: UserIcon },
];

export function BottomNav() {
  const pathname = usePathname();
  const { appUser } = useAuth();

  const getNavItems = () => {
    if(appUser?.role === 'admin') {
      return [
        { href: "/admin/dashboard", label: "Dashboard", icon: Home },
        { href: "/admin/products", label: "Products", icon: ShoppingBasket },
        { href: "/admin/orders", label: "Orders", icon: ListOrdered },
      ]
    }
    return [
      { href: "/", label: "Home", icon: Home },
      { href: "/orders", label: "Orders", icon: ListOrdered },
      { href: "/profile", label: "Profile", icon: UserIcon },
    ];
  }

  const items = getNavItems();

  return (
    <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[420px] h-[72px] bg-card border-t border-border shadow-[0_-1px_4px_rgba(0,0,0,0.05)] rounded-t-2xl">
      <div className="flex justify-around items-center h-full">
        {items.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <Link href={href} key={label} legacyBehavior>
              <a
                className={cn(
                  "flex flex-col items-center justify-center gap-1 text-muted-foreground transition-colors duration-200",
                  isActive ? "text-primary" : "hover:text-primary/80"
                )}
              >
                <Icon className="h-6 w-6" />
                <span className="text-xs font-medium">{label}</span>
              </a>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
