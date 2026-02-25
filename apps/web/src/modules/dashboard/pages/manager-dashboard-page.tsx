import { useAuth } from '@/modules/auth/hooks/useAuth';
import { UserInfoCard } from '@/shared/components/user-info-card';

export function ManagerDashboardPage() {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  return (
    <div className="p-6 md:p-8">
      <div className="mx-auto max-w-4xl">
        <UserInfoCard
          user={user}
          title="Manager Dashboard 📊"
          description="Team management and project oversight"
        />
      </div>
    </div>
  );
}
