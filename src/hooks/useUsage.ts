/**
 * useUsage hook - Fetch and manage usage data
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { useQuota } from './useQuota';
import type { UseUsageOptions, UseUsageResult, UsageData } from '../types';

/**
 * Hook to fetch usage data for a customer
 *
 * @example
 * ```tsx
 * function UsageDisplay({ customerId }) {
 *   const { data, isLoading, error } = useUsage({ customerId });
 *
 *   if (isLoading) return <div>Loading...</div>;
 *   if (error) return <div>Error: {error.message}</div>;
 *   if (!data) return null;
 *
 *   return (
 *     <div>
 *       <p>Tokens used: {data.tokens}</p>
 *       <p>Spent: ${(data.spendCents / 100).toFixed(2)}</p>
 *     </div>
 *   );
 * }
 * ```
 */
export function useUsage(options: UseUsageOptions): UseUsageResult {
  const { customerId, feature, pollInterval } = options;
  const quota = useQuota();

  const [data, setData] = useState<UsageData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const isMountedRef = useRef(true);

  const fetchUsage = useCallback(async () => {
    if (!customerId) {
      setData(null);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const result = await quota.check({
        customerId,
        feature,
      });

      if (!isMountedRef.current) return;

      const usage = result.usage;
      if (usage) {
        const limit = usage.limit ?? 0;
        const percentUsed = limit > 0 ? Math.min(100, (usage.tokens / limit) * 100) : 0;

        setData({
          tokens: usage.tokens,
          limit: usage.limit,
          spendCents: usage.spendCents,
          spendLimitCents: usage.spendLimitCents,
          percentUsed,
          isOverLimit: !result.allowed,
        });
      } else {
        setData({
          tokens: 0,
          spendCents: 0,
          percentUsed: 0,
          isOverLimit: false,
        });
      }
    } catch (err) {
      if (!isMountedRef.current) return;
      setError(err instanceof Error ? err : new Error('Failed to fetch usage'));
    } finally {
      if (isMountedRef.current) {
        setIsLoading(false);
      }
    }
  }, [quota, customerId, feature]);

  useEffect(() => {
    isMountedRef.current = true;
    fetchUsage();

    return () => {
      isMountedRef.current = false;
    };
  }, [fetchUsage]);

  useEffect(() => {
    if (!pollInterval || pollInterval <= 0) return;

    const interval = setInterval(fetchUsage, pollInterval);
    return () => clearInterval(interval);
  }, [pollInterval, fetchUsage]);

  return {
    data,
    isLoading,
    error,
    refetch: fetchUsage,
  };
}
