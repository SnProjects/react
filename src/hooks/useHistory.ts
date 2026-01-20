/**
 * useHistory hook - Fetch usage history data
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { useQuota } from './useQuota';
import type { UseHistoryResult, UsageRecord } from '../types';

interface UseHistoryOptions {
  /** Customer ID to fetch history for */
  customerId: string;
  /** Time period */
  period?: 'current_month' | 'last_30_days' | 'last_7_days';
  /** Feature to filter by */
  feature?: string;
}

function getPeriodDates(period: string): { startDate: Date; endDate: Date } {
  const now = new Date();
  const endDate = new Date(now);

  let startDate: Date;

  switch (period) {
    case 'last_7_days':
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 7);
      break;
    case 'last_30_days':
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 30);
      break;
    case 'current_month':
    default:
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
  }

  return { startDate, endDate };
}

/**
 * Hook to fetch usage history for a customer
 *
 * @example
 * ```tsx
 * function HistoryChart({ customerId }) {
 *   const { records, isLoading } = useHistory({
 *     customerId,
 *     period: 'last_30_days'
 *   });
 *
 *   if (isLoading) return <div>Loading...</div>;
 *
 *   return (
 *     <ul>
 *       {records.map(record => (
 *         <li key={record.date}>
 *           {record.date}: {record.tokensTotal} tokens
 *         </li>
 *       ))}
 *     </ul>
 *   );
 * }
 * ```
 */
export function useHistory(options: UseHistoryOptions): UseHistoryResult {
  const { customerId, period = 'current_month' } = options;
  const quota = useQuota();

  const [records, setRecords] = useState<UsageRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const isMountedRef = useRef(true);

  const fetchHistory = useCallback(async () => {
    if (!customerId) {
      setRecords([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const { startDate, endDate } = getPeriodDates(period);

      const result = await quota.billing.getUsage({
        customerId,
        startDate,
        endDate,
      });

      if (!isMountedRef.current) return;

      setRecords(
        result.records.map((r) => ({
          date: r.date,
          tokensIn: r.tokensIn,
          tokensOut: r.tokensOut,
          tokensTotal: r.tokensTotal,
          costCents: r.costCents,
          requests: r.requests,
        }))
      );
    } catch (err) {
      if (!isMountedRef.current) return;
      setError(err instanceof Error ? err : new Error('Failed to fetch history'));
    } finally {
      if (isMountedRef.current) {
        setIsLoading(false);
      }
    }
  }, [quota, customerId, period]);

  useEffect(() => {
    isMountedRef.current = true;
    fetchHistory();

    return () => {
      isMountedRef.current = false;
    };
  }, [fetchHistory]);

  return {
    records,
    isLoading,
    error,
    refetch: fetchHistory,
  };
}
