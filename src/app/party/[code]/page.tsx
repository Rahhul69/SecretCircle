import { Suspense } from 'react';
import LobbyClient from '@/components/LobbyClient';

async function LobbyLoader({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <LobbyClient code={code} />;
}

function LobbyFallback() {
  return (
    <main className="flex-1 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl space-y-4 animate-pulse">
        <div className="h-32 rounded-3xl bg-white/5" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="h-28 rounded-2xl bg-white/5" />
          <div className="h-28 rounded-2xl bg-white/5" />
          <div className="h-28 rounded-2xl bg-white/5" />
          <div className="h-28 rounded-2xl bg-white/5" />
        </div>
      </div>
    </main>
  );
}

export default function PartyLobbyPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <Suspense fallback={<LobbyFallback />}>
      <LobbyLoader params={params} />
    </Suspense>
  );
}
