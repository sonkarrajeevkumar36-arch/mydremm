import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Order, Product } from '@/lib/types';
import { StatCard } from '@/components/admin/StatCard';
import { Users, ShoppingBasket, ListOrdered, DollarSign } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

async function getStats() {
    const usersPromise = getDocs(collection(db, 'users'));
    const productsPromise = getDocs(collection(db, 'products'));
    const ordersPromise = getDocs(collection(db, 'orders'));

    const [usersSnapshot, productsSnapshot, ordersSnapshot] = await Promise.all([usersPromise, productsPromise, ordersPromise]);

    const totalUsers = usersSnapshot.size;
    const totalProducts = productsSnapshot.size;
    const totalOrders = ordersSnapshot.size;

    const orders = ordersSnapshot.docs.map(doc => doc.data() as Omit<Order, 'id'>);
    const totalRevenue = orders.reduce((acc, order) => acc + order.total, 0);

    const recentOrdersQuery = query(collection(db, 'orders'), orderBy('createdAt', 'desc'),_max: 5});
    const recentOrdersSnapshot = await getDocs(recentOrdersQuery);
    const recentOrders = recentOrdersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));

    return { totalUsers, totalProducts, totalOrders, totalRevenue, recentOrders };
}

export default async function AdminDashboardPage() {
    const { totalUsers, totalProducts, totalOrders, totalRevenue, recentOrders } = await getStats();

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold font-headline">Dashboard</h1>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard title="Total Users" value={totalUsers} icon={Users} />
                <StatCard title="Total Products" value={totalProducts} icon={ShoppingBasket} />
                <StatCard title="Total Orders" value={totalOrders} icon={ListOrdered} />
                <StatCard title="Total Revenue" value={formatCurrency(totalRevenue)} icon={DollarSign} />
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Recent Orders</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Order ID</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Amount</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {recentOrders.map((order) => (
                                <TableRow key={order.id}>
                                    <TableCell className="font-mono text-xs">#{order.id.substring(0, 8)}</TableCell>
                                    <TableCell>{order.createdAt.toDate().toLocaleDateString()}</TableCell>
                                    <TableCell>{order.status}</TableCell>
                                    <TableCell className="text-right">{formatCurrency(order.total)}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
