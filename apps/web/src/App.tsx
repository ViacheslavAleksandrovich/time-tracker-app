import { Toaster } from '@ui/sonner';
import { TooltipProvider } from '@ui/tooltip';

import { AppRouter } from '@/app';
import { RootLayout } from '@/layouts';

export function App() {
  return (
    <TooltipProvider>
      <RootLayout>
        <AppRouter />
        <Toaster position="top-right" richColors />
      </RootLayout>
    </TooltipProvider>
  );
}

export default App;
