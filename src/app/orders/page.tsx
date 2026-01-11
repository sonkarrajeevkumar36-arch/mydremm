import { collection, query, where, getDocs, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { auth } from "@/lib/firebase";
import { headers } from "next/headers";
import type { Order } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { redirect } from "next/navigation";


// This is a workaround to get the current user on the server.
// In a real app, you'd likely use a session management library.
async function getCurrentUserId() {
  return new Promise<string | null>((resolve) => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      unsubscribe();
      resolve(user ? user.uid : null);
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
  const userId = await getCurrentUserId();

  if (!userId) {
    redirect('/login');
  }

  const orders = await getOrders(userId);

  return (
    <div className="container mx-auto py-8">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">My Orders</CardTitle>
          <CardDescription>View your past and current orders.</CardDescription>
        </CardHeader>
        <CardContent>
          {orders.length === 0 ? (
            <div className="text-center py-16 border-2 border-dashed rounded-lg">
                <p className="text-muted-foreground">You haven't placed any orders yet.</p>
                <Button asChild className="mt-4">
                    <Link href="/">Start Shopping</Link>
                </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="hidden sm:table-cell">Order ID</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="hidden sm:table-cell font-mono text-xs text-muted-foreground">#{order.id.substring(0, 8)}</TableCell>
                    <TableCell>{order.createdAt.toDate().toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Badge variant={order.status === 'delivered' ? 'default' : 'secondary'}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </Badge>
                    </TableCell>
                     <TableCell>
                       {order.items.reduce((acc, item) => acc + item.quantity, 0)}
                    </TableCell>
                    <TableCell className="text-right font-medium">{formatCurrency(order.total)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
