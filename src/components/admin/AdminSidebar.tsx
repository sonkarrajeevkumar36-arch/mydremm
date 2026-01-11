"use client";

import { usePathname, useRouter } from 'next/navigation';
import { Sidebar, SidebarHeader, SidebarContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter } from '@/components/ui/sidebar';
import { LayoutGrid, ShoppingBasket, ListOrdered, LogOut, ArrowLeft } from 'lucide-react';
import type { AppUser } from '@/lib/types';
import { Button } from '../ui/button';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export function AdminSidebar({ user }: { user: AppUser }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };
  
  return (
    <Sidebar side="left" collapsible="icon" className="border-r">
      <SidebarHeader>
        <div className="flex items-center gap-2 group-data-[collapsible=icon]:justify-center">
            <ShoppingBasket className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg group-data-[collapsible=icon]:hidden">ZypMart Admin</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton 
              onClick={() => router.push('/admin/dashboard')}
              isActive={pathname === '/admin/dashboard'} 
              tooltip="Dashboard"
            >
              <LayoutGrid />
              <span>Dashboard</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton 
              onClick={() => router.push('/admin/products')}
              isActive={pathname === '/admin/products'} 
              tooltip="Products"
            >
              <ShoppingBasket />
              <span>Products</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton 
              onClick={() => router.push('/admin/orders')}
              isActive={pathname === '/admin/orders'} 
              tooltip="Orders"
            >
              <ListOrdered />
              <span>Orders</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
         <SidebarMenu>
            <SidebarMenuItem>
                <SidebarMenuButton 
                onClick={() => router.push('/')}
                tooltip="Back to shop"
                >
                <ArrowLeft />
                <span>Back to Shop</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <SidebarMenuButton 
                onClick={handleLogout}
                tooltip="Log Out"
                >
                <LogOut />
                <span>Log Out</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
         </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
