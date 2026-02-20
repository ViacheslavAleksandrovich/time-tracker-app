import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore, selectIsAuthenticated, selectUser } from '@/modules/auth/stores';
import { useAuth } from '@/modules/auth/hooks/useAuth';
import { appRoutes } from '@/shared/constants/routes';
import { Button } from '@ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@ui/card';
import { ShieldAlert, LogOut } from 'lucide-react';

export const ProtectedLayout = () => {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const user = useAuthStore(selectUser);
  const { logout } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to={appRoutes.login} replace />;
  }

  if (user && !user.isActive) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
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

  return (
    <div>
      <Outlet />
    </div>
  );
};
