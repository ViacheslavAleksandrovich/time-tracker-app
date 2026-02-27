import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@ui/card';

import type { User } from '@/shared/types/user';

interface UserInfoCardProps {
  user: User;
  title: string;
  description: string;
}

export function UserInfoCard({ user, title, description }: UserInfoCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-muted-foreground text-sm">Email</p>
            <p className="font-medium">{user.email}</p>
          </div>

          <div>
            <p className="text-muted-foreground text-sm">Name</p>
            <p className="font-medium">{user.name}</p>
          </div>

          <div>
            <p className="text-muted-foreground text-sm">Role</p>
            <p className="font-medium capitalize">{user.role.toLowerCase()}</p>
          </div>

          <div>
            <p className="text-muted-foreground text-sm">OAuth Provider</p>
            <p className="font-medium capitalize">{user.provider}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
