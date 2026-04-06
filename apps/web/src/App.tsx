import { ThemeProvider } from 'next-themes';

import { Toaster } from '@ui/sonner';
import { TooltipProvider } from '@ui/tooltip';

import { AppRouter } from '@/app';
import { RootLayout } from '@/layouts';

export function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
      <TooltipProvider>
        <RootLayout>
          <AppRouter />
          <Toaster position="top-right" richColors />
        </RootLayout>
      </TooltipProvider>
    </ThemeProvider>
  );
}

export default App;
