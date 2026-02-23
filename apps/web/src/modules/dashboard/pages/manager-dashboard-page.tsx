import { LogOut } from 'lucide-react';
import { Button } from '@ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@ui/card';
import { useAuth } from '@/modules/auth/hooks/useAuth';

export function ManagerDashboardPage() {
  const { user, logout, isLoggingOut } = useAuth();

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg font-semibold">Time-Tracker App</span>
            <span className="rounded-md bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700">
              Manager
            </span>
          </div>

          <Button variant="outline" onClick={logout} disabled={isLoggingOut} className="gap-2">
            <LogOut className="size-4" />
            Logout
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Manager Dashboard 📊</CardTitle>
            <CardDescription>Team management and project oversight</CardDescription>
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
                <p className="text-sm text-muted-foreground">Role</p>
                <p className="font-medium capitalize">{user.role.toLowerCase()}</p>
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
