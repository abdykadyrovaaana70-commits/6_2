'use client';

import { Button } from '@/components/ui/button';

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-semibold">CRM временно недоступна</h1>
        <p className="mt-3 text-sm text-foreground/70">Данные защищены. Попробуйте повторить запрос, система восстановит соединение автоматически.</p>
        <Button className="mt-6" onClick={reset}>Повторить</Button>
      </div>
    </main>
  );
}
