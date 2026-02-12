'use client';

import { useParams, useRouter } from 'next/navigation';
import HotelDetails from '@/components/HotelDetails';
import { useApp } from '@/providers/AppContext';

export default function HotelDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { startImpersonation } = useApp();
  const hotelId = String(params.hotelId ?? '');

  return (
    <HotelDetails
      hotelId={hotelId}
      onBack={() => router.push('/hotels')}
      onLoginAsAdmin={(tenantId: string, hotelName: string) => startImpersonation(tenantId, hotelName)}
    />
  );
}
