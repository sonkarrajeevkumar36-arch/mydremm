'use client';

import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LogOut } from 'lucide-react';
import { useEffect } from 'react';

export default function ProfilePage() {
  const { appUser, user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !appUser) {
      router.push('/login');
    }
  }, [loading, appUser, router]);

  const handleSignOut = async () => {
    await auth.signOut();
    router.push('/login');
  };

  if (loading || !appUser) {
    return (
        <div className="flex items-center justify-center h-full p-4">
            <div className="w-full max-w-sm space-y-4">
                <Card>
                    <CardHeader className="items-center text-center">
                        <Avatar className="h-24 w-24 mb-2">
                            <AvatarFallback></AvatarFallback>
                        </Avatar>
                        <CardTitle>Loading...</CardTitle>
                        <CardDescription>Loading user data...</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                         <Button className="w-full" disabled>
                            <LogOut className="mr-2 h-4 w-4" /> Sign Out
                        </Button>
                    </CardContent>
                </Card>
            </div>
      </div>
    );
  }

  const getInitials = (email: string | null | undefined) => {
    if (!email) return '..';
    return email.substring(0, 2).toUpperCase();
  }

  return (
    <div className="flex items-center justify-center h-full p-4">
       <div className="w-full max-w-sm space-y-4">
        <Card>
            <CardHeader className="items-center text-center">
                <Avatar className="h-24 w-24 mb-2">
                    <AvatarImage src={user?.photoURL || ''} alt={appUser.email || ''} />
                    <AvatarFallback>{getInitials(appUser.email)}</AvatarFallback>
                </Avatar>
                <CardTitle>{appUser.email}</CardTitle>
                <CardDescription>Role: {appUser.role}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <Button onClick={handleSignOut} className="w-full">
                    <LogOut className="mr-2 h-4 w-4" /> Sign Out
                </Button>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
