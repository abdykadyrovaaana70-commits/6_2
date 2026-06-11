'use client';

import { useQuery } from '@tanstack/react-query';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Bell, Car, Command, Download, Moon, Plus, Search, ShieldCheck, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { FormEvent, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { api } from '@/lib/api';
import { money } from '@/lib/utils';
import { useUiStore } from '@/lib/store';
import type { Dashboard } from './types';

const columns = [
  ['NEW', 'Новый'],
  ['IN_PROGRESS', 'В работе'],
  ['WAITING', 'Ожидание'],
  ['DONE', 'Готово'],
  ['DELIVERED', 'Выдано'],
  ['CANCELLED', 'Отменено'],
];

export function DashboardShell() {
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({ queryKey: ['dashboard'], queryFn: () => api<Dashboard>('/dashboard'), retry: false });
  const { theme, setTheme } = useTheme();
  const setCommandOpen = useUiStore((s) => s.setCommandOpen);

  if (isError) return <LoginPanel onSuccess={() => queryClient.invalidateQueries({ queryKey: ['dashboard'] })} />;

  return (
    <main className="min-h-screen px-4 py-4 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-lg bg-primary text-background"><Car size={22} /></div>
          <div>
            <h1 className="text-xl font-semibold tracking-normal">RedTeam Auto CRM</h1>
            <p className="text-sm text-foreground/60">Русификация, мультимедиа, ПО и финансы в одном контуре</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={() => setCommandOpen(true)}><Command size={16} />Команды</Button>
          <Button><Search size={16} />Поиск</Button>
          <Button><Download size={16} />Экспорт</Button>
          <Button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}</Button>
        </div>
      </header>

      <section className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {isLoading ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32" />) : (
          <>
            <Metric title="Общий доход" value={money(data?.totalIncome ?? 0)} tone="text-emerald-300" />
            <Metric title="Общий расход" value={money(data?.totalExpense ?? 0)} tone="text-rose-300" />
            <Metric title="Чистая прибыль" value={money(data?.netProfit ?? 0)} tone="text-primary" />
            <Metric title="Доход сегодня" value={money(data?.todayIncome ?? 0)} tone="text-sky-300" />
          </>
        )}
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-[1.4fr_.8fr]">
        <Card className="p-4">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">График прибыли по маркам</h2>
            <ShieldCheck className="text-primary" size={18} />
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.brandProfit ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" stroke="currentColor" />
                <YAxis stroke="currentColor" />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }} />
                <Bar dataKey="profit" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-4">
          <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Уведомления</h2><Bell size={18} /></div>
          <div className="space-y-3">
            {(data?.notifications ?? []).map((item) => <div key={item.id} className="rounded-md border border-border bg-muted p-3 text-sm">{item.title}</div>)}
            <div className="rounded-md border border-border bg-muted p-3 text-sm">AI: BYD и Zeekr дают самый высокий средний чек. Увеличьте слот техников на пятницу.</div>
          </div>
        </Card>
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-[.9fr_1.1fr]">
        <Card className="p-4">
          <h2 className="mb-4 font-semibold">Последние сделки</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="text-left text-foreground/50"><tr><th>Заказ</th><th>Клиент</th><th>Статус</th><th>Сумма</th></tr></thead>
              <tbody>
                {(data?.latestOrders ?? []).map((order) => (
                  <tr key={order.id} className="border-t border-border"><td className="py-3">{order.title}</td><td>{order.client.name}</td><td>{label(order.status)}</td><td>{money(Number(order.totalAmount))}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card className="p-4">
          <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Kanban заказов</h2><Button><Plus size={16} />Сделка</Button></div>
          <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
            {columns.map(([status, title]) => (
              <div key={status} className="min-h-40 rounded-lg border border-border bg-background/40 p-2">
                <div className="mb-2 text-xs font-semibold uppercase text-foreground/50">{title}</div>
                {(data?.latestOrders ?? []).filter((o) => o.status === status).map((order) => (
                  <motion.div layout key={order.id} className="mb-2 rounded-md bg-card p-3 text-xs shadow">
                    <div className="font-medium">{order.title}</div>
                    <div className="mt-1 text-foreground/50">{order.client.name}</div>
                  </motion.div>
                ))}
              </div>
            ))}
          </div>
        </Card>
      </section>
    </main>
  );
}

function Metric({ title, value, tone }: { title: string; value: string; tone: string }) {
  return <Card className="p-5"><p className="text-sm text-foreground/55">{title}</p><p className={`mt-3 text-2xl font-semibold ${tone}`}>{value}</p></Card>;
}

function label(status: string) {
  return columns.find(([key]) => key === status)?.[1] ?? status;
}

function LoginPanel({ onSuccess }: { onSuccess: () => void }) {
  const [email, setEmail] = useState('owner@redteam.local');
  const [password, setPassword] = useState('ChangeMe!2026');
  const mutation = useMutation({
    mutationFn: () => api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
    onSuccess,
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    mutation.mutate();
  }

  return (
    <main className="grid min-h-screen place-items-center px-4">
      <Card className="w-full max-w-sm p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-lg bg-primary text-background"><Car size={22} /></div>
          <div>
            <h1 className="text-lg font-semibold">RedTeam Auto CRM</h1>
            <p className="text-sm text-foreground/60">Вход в рабочую панель</p>
          </div>
        </div>
        <form className="space-y-3" onSubmit={submit}>
          <input className="h-11 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-primary" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
          <input className="h-11 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-primary" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Пароль" type="password" />
          {mutation.isError && <p className="text-sm text-rose-300">Не удалось войти. Проверьте данные.</p>}
          <Button className="w-full bg-primary text-background hover:text-background" disabled={mutation.isPending}>{mutation.isPending ? 'Входим...' : 'Войти'}</Button>
        </form>
      </Card>
    </main>
  );
}
