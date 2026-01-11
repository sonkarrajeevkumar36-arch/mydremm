import { collection, getDocs, orderBy, query, getDoc, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Order, AppUser } from '@/lib/types';
import { OrdersTable } from '@/components/admin/OrdersTable';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

async function getAllOrders(): Promise<Order[]> {
  const ordersCol = collection(db, 'orders');
  const q = query(ordersCol, orderBy('createdAt', 'desc'));
  const ordersSnapshot = await getDocs(q);
  
  const ordersWithUserInfo = await Promise.all(ordersSnapshot.docs.map(async (orderDoc) => {
    const orderData = orderDoc.data() as Omit<Order, 'id'>;
    const userDoc = await getDoc(doc(db, 'users', orderData.userId));
    const userData = userDoc.data() as AppUser | undefined;
    
    return {
      id: orderDoc.id,
      ...orderData,
      userId: userData?.email || orderData.userId, // Replace ID with email if available
    } as Order;
  }));

  return ordersWithUserInfo;
}

export default async function AdminOrdersPage() {
  const orders = await getAllOrders();

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">Orders</h1>
      <Card>
        <CardHeader>
          <CardTitle>Manage Orders</CardTitle>
          <CardDescription>View and update customer orders.</CardDescription>
        </CardHeader>
        <CardContent>
          <OrdersTable orders={orders} />
        </CardContent>
      </Card>
    </div>
  );
}
