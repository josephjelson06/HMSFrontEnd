'use client';

import Hotels from '@/components/Hotels';
import { useApp } from '@/providers/AppContext';
import { useRouter } from 'next/navigation';

export default function HotelsPage() {
  const router = useRouter();
  const { startImpersonation } = useApp();

  return (
    <Hotels
      onSelectHotel={(hotelId: string) => router.push(`/hotels/${hotelId}`)}
      onLoginAsAdmin={(tenantId: string, hotelName: string) => {
        startImpersonation(tenantId, hotelName);
      }}
    />
  );
}
