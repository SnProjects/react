/**
 * @quotadev/react - Embeddable React components for usage displays
 *
 * @example
 * ```tsx
 * import { QuotaProvider, UsageMeter, UsageHistory } from '@quotadev/react';
 *
 * function App() {
 *   return (
 *     <QuotaProvider apiKey={process.env.QUOTA_API_KEY}>
 *       <UsageMeter
 *         customerId={currentUser.id}
 *         feature="ai-summarization"
 *         showUpgradePrompt={true}
 *         upgradeUrl="/pricing"
 *       />
 *       <UsageHistory
 *         customerId={currentUser.id}
 *         period="current_month"
 *         theme="dark"
 *       />
 *     </QuotaProvider>
 *   );
 * }
 * ```
 */

// Provider
export { QuotaProvider, useQuotaContext } from "./provider";

// Components
export { UsageMeter } from "./components/UsageMeter";
export { UsageHistory } from "./components/UsageHistory";

// Hooks
export { useQuota } from "./hooks/useQuota";
export { useUsage } from "./hooks/useUsage";
export { useHistory } from "./hooks/useHistory";

// Types
export type {
  QuotaProviderProps,
  QuotaContextValue,
  UsageData,
  UseUsageOptions,
  UseUsageResult,
  UsageMeterProps,
  UsageHistoryProps,
  UsageRecord,
  UseHistoryResult,
} from "./types";
