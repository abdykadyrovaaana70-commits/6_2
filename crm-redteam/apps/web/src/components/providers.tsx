'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { ReactNode, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { Toaster, toast } from 'sonner';

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: 2, staleTime: 30_000 } } }));
  useEffect(() => {
    const socket = io(process.env.NEXT_PUBLIC_WS_URL ?? 'ws://localhost:4000', { withCredentials: true, reconnectionAttempts: Infinity });
    socket.on('orders.changed', () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.info('Заказы обновлены');
    });
    socket.on('finance.changed', () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Финансы обновлены');
    });
    return () => {
      socket.close();
    };
  }, [queryClient]);
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <QueryClientProvider client={queryClient}>
        {children}
        <Toaster richColors position="top-right" />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
