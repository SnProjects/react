/**
 * useQuota hook - Access to the Quota SDK within React components
 */

import { useMemo } from "react";
import { Quota } from "@quotadev/sdk";
import { useQuotaContext } from "../provider";

/**
 * Hook to get a configured Quota SDK instance
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const quota = useQuota();
 *
 *   const handleAction = async () => {
 *     await quota.track({
 *       customerId: 'cus_123',
 *       feature: 'ai-chat',
 *       tokens: { input: 100, output: 50 }
 *     });
 *   };
 *
 *   return <button onClick={handleAction}>Do Action</button>;
 * }
 * ```
 */
export function useQuota(): Quota {
  const { apiKey, baseUrl } = useQuotaContext();

  const quota = useMemo(() => {
    return new Quota({ apiKey, baseUrl });
  }, [apiKey, baseUrl]);

  return quota;
}
