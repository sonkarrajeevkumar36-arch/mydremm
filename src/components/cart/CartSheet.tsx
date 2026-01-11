"use client";

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter, SheetClose } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import { formatCurrency } from "@/lib/utils";
import { CartItem } from "./CartItem";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { checkoutAction } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";

export function CartSheet() {
  const { cart, isCartOpen, toggleCart, loading: cartLoading, clearCart } = useCart();
  const { user } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const total = cart?.items.reduce((acc, item) => acc + item.price * item.quantity, 0) ?? 0;

  const handleCheckout = async () => {
    if (!user) {
        toast({
            title: "Authentication required",
            description: "Please log in to proceed to checkout.",
            variant: "destructive"
        });
        toggleCart();
        router.push("/login");
        return;
    }

    setIsCheckingOut(true);
    try {
        const result = await checkoutAction();
        if (result.success) {
            toast({
                title: "Checkout successful!",
                description: `Your order #${result.orderId} has been placed.`,
            });
            await clearCart();
            toggleCart();
            router.push("/orders");
        } else {
            throw new Error(result.error);
        }
    } catch (error: any) {
        toast({
            title: "Checkout failed",
            description: error.message || "An unexpected error occurred.",
            variant: "destructive",
        });
    } finally {
        setIsCheckingOut(false);
    }
  };

  return (
    <Sheet open={isCartOpen} onOpenChange={toggleCart}>
      <SheetContent className="flex flex-col">
        <SheetHeader>
          <SheetTitle>Your Cart</SheetTitle>
        </SheetHeader>
        <Separator />
        {cartLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <p>Loading cart...</p>
          </div>
        ) : !cart || cart.items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <p className="text-lg font-semibold">Your cart is empty</p>
            <p className="text-muted-foreground mt-2">Start adding some groceries!</p>
            <Button asChild onClick={toggleCart} className="mt-4">
              <Link href="/">Continue Shopping</Link>
            </Button>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-grow my-4 pr-4">
              <div className="flex flex-col gap-4">
                {cart.items.map((item) => (
                  <CartItem key={item.productId} item={item} />
                ))}
              </div>
            </ScrollArea>
            <Separator />
            <SheetFooter className="mt-4">
              <div className="w-full space-y-4">
                <div className="flex justify-between items-center font-semibold text-lg">
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
                <Button onClick={handleCheckout} className="w-full" disabled={isCheckingOut}>
                  {isCheckingOut && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Checkout
                </Button>
              </div>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
