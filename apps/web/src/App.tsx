import { Toaster } from '@ui/sonner';
import { TooltipProvider } from '@ui/tooltip';
import { RootLayout } from '@/layouts';
import { AppRouter } from '@/app';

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
