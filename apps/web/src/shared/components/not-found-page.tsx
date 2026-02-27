import { useNavigate } from 'react-router-dom';

import { FileQuestion } from 'lucide-react';

import { Button } from '@ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@ui/card';

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="bg-background flex min-h-screen items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader className="items-center text-center">
          <FileQuestion className="text-muted-foreground mb-2 size-12" />
          <CardTitle className="text-xl font-bold">Page Not Found</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4 text-center">
          <p className="text-muted-foreground">
            The page you are looking for does not exist or has been moved.
          </p>
          <Button onClick={() => navigate(-1)} variant="outline">
            Go Back
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
