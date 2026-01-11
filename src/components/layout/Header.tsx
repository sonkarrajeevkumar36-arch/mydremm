"use client";

import Link from "next/link";
import { ShoppingBasket, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserNav } from "./UserNav";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { Badge } from "@/components/ui/badge";

export function Header() {
  const { user, loading } = useAuth();
  const { toggleCart, cart } = useCart();
  const cartItemCount = cart?.items.reduce((acc, item) => acc + item.quantity, 0) ?? 0;

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="mr-4 flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="font-bold font-headline">ZYPSO mart</span>
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-end space-x-2">
          <Button variant="ghost" size="icon" onClick={toggleCart} aria-label="Open cart">
            <ShoppingBasket className="h-5 w-5" />
            {cartItemCount > 0 && (
               <Badge
                 variant="destructive"
                 className="absolute top-1 right-1 h-5 w-5 flex items-center justify-center p-1 text-xs"
               >
                 {cartItemCount}
               </Badge>
            )}
          </Button>
          {!loading && <UserNav user={user} />}
        </div>
      </div>
    </header>
  );
}
