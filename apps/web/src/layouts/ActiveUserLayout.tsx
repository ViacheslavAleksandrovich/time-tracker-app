import { Navigate, Outlet } from 'react-router-dom';

import { LogOut, ShieldAlert } from 'lucide-react';

import { Button } from '@ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@ui/card';

import { useAuth } from '@/modules/auth/hooks/useAuth';
import { selectUser, useAuthStore } from '@/modules/auth/stores';
import { appRoutes } from '@/shared/constants/routes';

export const ActiveUserLayout = () => {
  const user = useAuthStore(selectUser);
  const { logout } = useAuth();

  if (!user) {
    return <Navigate to={appRoutes.login} replace />;
  }

  if (!user.isActive) {
    return (
      <div className="bg-background flex min-h-screen items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="items-center text-center">
            <ShieldAlert className="mb-2 size-12 text-amber-500" />
            <CardTitle className="text-xl font-bold">Account Under Review</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4 text-center">
            <p className="text-muted-foreground">
              Your account is currently being reviewed by the moderation team. You will be granted
              access once the review is complete.
            </p>
            <Button variant="outline" onClick={logout} className="gap-2">
              <LogOut className="size-4" />
              Log out
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <Outlet />;
};
