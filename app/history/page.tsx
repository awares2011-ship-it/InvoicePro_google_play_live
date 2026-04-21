import { Suspense } from 'react';
import HistoryClient from './HistoryClient';

export default function HistoryPage() {
  return (
    <Suspense>
      <HistoryClient />
    </Suspense>
  );
}
