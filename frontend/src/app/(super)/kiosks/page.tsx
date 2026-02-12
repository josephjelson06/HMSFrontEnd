'use client';

import KioskFleet from '@/components/KioskFleet';
import { useRouter } from 'next/navigation';

export default function KiosksPage() {
  const router = useRouter();

  return (
    <KioskFleet
      onNavigateDetail={(id: string) => router.push(`/kiosks/${id}`)}
    />
  );
}
