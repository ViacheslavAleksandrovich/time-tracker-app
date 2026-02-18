import { Toaster } from '@ui/sonner';
import { RootLayout } from '@/layouts';
import { AppRouter } from '@/app';

export function App() {
  return (
    <RootLayout>
      <AppRouter />
      <Toaster position="top-right" richColors />
    </RootLayout>
  );
}

export default App;
