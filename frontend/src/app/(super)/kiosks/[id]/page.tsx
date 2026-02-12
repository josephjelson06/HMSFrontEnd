'use client';

import { useParams, useRouter } from 'next/navigation';
import KioskDetail from '@/components/KioskDetail';

export default function KioskDetailPage() {
  const params = useParams();
  const router = useRouter();
  const kioskId = (params.id as string) || 'ATC-SN-7766';

  return (
    <KioskDetail
      kioskId={kioskId}
      onBack={() => router.push('/kiosks')}
    />
  );
}
