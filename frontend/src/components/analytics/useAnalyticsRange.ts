import { useMemo, useState } from 'react';
import type { RangeValue } from './AnalyticsPrimitives';

export function useAnalyticsRange(defaultRange: RangeValue = '30d') {
  const [range, setRange] = useState<RangeValue>(defaultRange);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const query = useMemo(() => {
    const q: Record<string, string> = { range };
    if (range === 'custom' && from && to) { q.from = from; q.to = to; }
    return q;
  }, [range, from, to]);
  return { range, setRange, from, setFrom, to, setTo, query };
}
