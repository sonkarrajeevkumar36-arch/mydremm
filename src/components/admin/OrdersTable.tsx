"use client";

import type { Order } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils';
import { updateOrderStatusAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

export function OrdersTable({ orders }: { orders: Order[] }) {
  const { toast } = useToast();
  
  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      const result = await updateOrderStatusAction(orderId, newStatus);
      if (result.error) throw new Error(result.error);
      toast({ title: 'Order status updated successfully.' });
    } catch (error: any) {
      toast({ title: 'Error updating status', description: error.message, variant: 'destructive' });
    }
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Order ID</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Customer Email</TableHead>
          <TableHead>Items</TableHead>
          <TableHead>Total</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow key={order.id}>
            <TableCell className="font-mono text-xs">#{order.id.substring(0, 8)}</TableCell>
            <TableCell>{order.createdAt.toDate().toLocaleDateString()}</TableCell>
            <TableCell>{order.userId}</TableCell> {/* Note: In a real app, you'd fetch the user's email */}
            <TableCell>{order.items.reduce((acc, item) => acc + item.quantity, 0)}</TableCell>
            <TableCell>{formatCurrency(order.total)}</TableCell>
            <TableCell>
              <Select defaultValue={order.status} onValueChange={(value) => handleStatusChange(order.id, value)}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue>
                    <Badge variant={order.status === 'delivered' ? 'default' : 'secondary'}>
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </Badge>
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="shipped">Shipped</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                </SelectContent>
              </Select>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
