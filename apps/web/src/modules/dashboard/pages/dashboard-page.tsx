import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { Button } from '@ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@ui/card';
import { appRoutes } from '@/shared/constants/routes';
import { useAuth } from '@/modules/auth/hooks/useAuth';
import { toast } from 'sonner';
import { useEffect } from 'react';

export function DashboardPage() {
  const { user, logout, isLoggingOut, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated && !isLoggingOut) {
      toast.success('Successfully logged out');
      navigate(appRoutes.login);
    }
  }, [isAuthenticated, isLoggingOut, navigate]);

  const handleLogout = () => {
    logout();
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg font-semibold">Time-Tracker App</span>
          </div>

          <Button variant="outline" onClick={handleLogout} className="gap-2">
            <LogOut className="size-4" />
            Logout
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Welcome! 👋</CardTitle>
            <CardDescription>You have successfully logged in</CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium">{user.email}</p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Name</p>
                <p className="font-medium">{user.name}</p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">ID</p>
                <p className="font-mono text-sm">{user.id}</p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">OAuth Provider</p>
                <p className="font-medium capitalize">{user.provider}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
