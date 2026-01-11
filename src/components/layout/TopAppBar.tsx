"use client";

import Link from "next/link";
import { ShoppingBasket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/useCart";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";

export function TopAppBar() {
  const { toggleCart, cart } = useCart();
  const { appUser } = useAuth();
  const cartItemCount = cart?.items.reduce((acc, item) => acc + item.quantity, 0) ?? 0;

  return (
    <header className="sticky top-0 z-40 w-full h-16 flex items-center justify-between px-4 bg-secondary text-secondary-foreground shadow-md">
      <Link href="/" className="flex items-center">
        <span className="font-bold text-xl"><span className="text-primary">ZYPSO</span> mart</span>
      </Link>
      
      {appUser?.role !== 'admin' && (
        <Button variant="ghost" size="icon" onClick={toggleCart} aria-label="Open cart" className="relative text-secondary-foreground">
          <ShoppingBasket className="h-6 w-6" />
          {cartItemCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-1 text-xs"
            >
              {cartItemCount}
            </Badge>
          )}
        </Button>
      )}
    </header>
  );
}
