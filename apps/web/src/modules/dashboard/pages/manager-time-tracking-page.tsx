import { Loader2 } from 'lucide-react';

export function ManagerTimeTrackingPage() {
  return (
    <div className="bg-background min-h-screen p-8">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-4 text-2xl font-bold">Time Tracking ⏱️</h1>
        <div className="text-muted-foreground flex items-center gap-2">
          <Loader2 className="size-4 animate-spin" />
          <p>Coming soon...</p>
        </div>
      </div>
    </div>
  );
}
