import { collection, query, where, getDocs, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { auth } from "@/lib/firebase";
import type { Order } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { redirect } from "next/navigation";
import { onAuthStateChanged, User } from "firebase/auth";


// This is a workaround to get the current user on the server.
// In a real app, you'd likely use a session management library.
async function getCurrentUser(): Promise<User | null> {
  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe();
      resolve(user);
    });
  });
}

async function getOrders(userId: string): Promise<Order[]> {
  const ordersCol = collection(db, "orders");
  const q = query(ordersCol, where("userId", "==", userId), orderBy("createdAt", "desc"));
  const ordersSnapshot = await getDocs(q);
  const orderList = ordersSnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Order[];
  return orderList;
}

export default async function OrdersPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  const orders = await getOrders(user.uid);

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">My Orders</h1>
      {orders.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed rounded-lg bg-card">
            <p className="text-muted-foreground">You haven't placed any orders yet.</p>
            <Button asChild className="mt-4">
                <Link href="/">Start Shopping</Link>
            </Button>
        </div>
      ) : (
        <div className="space-y-4">
        {orders.map((order) => (
          <Card key={order.id} className="overflow-hidden">
            <CardHeader className="flex flex-row justify-between items-start bg-muted/30 p-4">
              <div>
                <p className="font-semibold">Order #{order.id.substring(0, 7)}</p>
                <p className="text-sm text-muted-foreground">{order.createdAt.toDate().toLocaleDateString()}</p>
              </div>
              <Badge variant={order.status === 'delivered' ? 'default' : 'secondary'}>
                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
              </Badge>
            </CardHeader>
            <CardContent className="p-4">
              <div className="space-y-2">
                {order.items.map(item => (
                  <div key={item.productId} className="flex justify-between items-center text-sm">
                    <p>{item.name} <span className="text-muted-foreground">x {item.quantity}</span></p>
                    <p className="font-medium">{formatCurrency(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>
              <div className="border-t my-2"></div>
              <div className="flex justify-between font-bold">
                <p>Total</p>
                <p>{formatCurrency(order.total)}</p>
              </div>
            </CardContent>
          </Card>
        ))}
        </div>
      )}
    </div>
  );
}
