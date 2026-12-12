import { Suspense } from 'react';
import DashboardClient from '@/components/DashboardClient';

async function DashboardLoader({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const [{ code }, { tab }] = await Promise.all([params, searchParams]);
  const initialTab = tab === 'match' ? 'match' : 'wishes';
  return <DashboardClient code={code} initialTab={initialTab} />;
}

function DashboardFallback() {
  return (
    <main className="flex-1 px-4 py-8">
      <div className="mx-auto max-w-2xl space-y-4 animate-pulse">
        <div className="h-20 rounded-3xl bg-white/5" />
        <div className="h-44 rounded-3xl bg-white/5" />
        <div className="h-32 rounded-3xl bg-white/5" />
      </div>
    </main>
  );
}

export default function PartyDashboardPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  return (
    <Suspense fallback={<DashboardFallback />}>
      <DashboardLoader params={params} searchParams={searchParams} />
    </Suspense>
  );
}
