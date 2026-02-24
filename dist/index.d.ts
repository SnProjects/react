import * as react_jsx_runtime from 'react/jsx-runtime';
import { Quota } from '@usequota/sdk';

/**
 * @usequota/react Types
 */
interface QuotaProviderProps {
    /** API key for authentication */
    apiKey: string;
    /** Base URL for the API (defaults to https://api.usequota.dev) */
    baseUrl?: string;
    /** Children to render */
    children: React.ReactNode;
}
interface QuotaContextValue {
    /** API key */
    apiKey: string;
    /** Base URL */
    baseUrl: string;
    /** Whether the provider is configured */
    isConfigured: boolean;
}
interface UsageData {
    /** Total tokens used */
    tokens: number;
    /** Token limit (if any) */
    limit?: number;
    /** Amount spent in cents */
    spendCents: number;
    /** Spend limit in cents (if any) */
    spendLimitCents?: number;
    /** Percentage of limit used (0-100) */
    percentUsed: number;
    /** Whether the user is over their limit */
    isOverLimit: boolean;
}
interface UseUsageOptions {
    /** Customer ID to fetch usage for */
    customerId: string;
    /** Feature to filter by */
    feature?: string;
    /** Polling interval in milliseconds (default: disabled) */
    pollInterval?: number;
}
interface UseUsageResult {
    /** Current usage data */
    data: UsageData | null;
    /** Whether data is loading */
    isLoading: boolean;
    /** Error if any */
    error: Error | null;
    /** Refetch the data */
    refetch: () => Promise<void>;
}
interface UsageMeterProps {
    /** Customer ID */
    customerId: string;
    /** Feature to display usage for */
    feature?: string;
    /** Show upgrade prompt when near/over limit */
    showUpgradePrompt?: boolean;
    /** URL to redirect to for upgrade */
    upgradeUrl?: string;
    /** Custom label */
    label?: string;
    /** Size variant */
    size?: "sm" | "md" | "lg";
    /** Custom class name */
    className?: string;
}
interface UsageHistoryProps {
    /** Customer ID */
    customerId: string;
    /** Time period to show */
    period?: "current_month" | "last_30_days" | "last_7_days";
    /** Feature to filter by */
    feature?: string;
    /** Theme */
    theme?: "light" | "dark" | "auto";
    /** Show as chart or table */
    view?: "chart" | "table";
    /** Custom class name */
    className?: string;
}
interface UsageRecord {
    /** Date */
    date: string;
    /** Input tokens */
    tokensIn: number;
    /** Output tokens */
    tokensOut: number;
    /** Total tokens */
    tokensTotal: number;
    /** Cost in cents */
    costCents: number;
    /** Number of requests */
    requests: number;
}
interface UseHistoryResult {
    /** Usage records */
    records: UsageRecord[];
    /** Whether data is loading */
    isLoading: boolean;
    /** Error if any */
    error: Error | null;
    /** Refetch the data */
    refetch: () => Promise<void>;
}

/**
 * Provider component that wraps your app and provides Quota context
 *
 * @example
 * ```tsx
 * import { QuotaProvider } from '@usequota/react';
 *
 * function App() {
 *   return (
 *     <QuotaProvider apiKey={process.env.QUOTA_API_KEY}>
 *       <YourApp />
 *     </QuotaProvider>
 *   );
 * }
 * ```
 */
declare function QuotaProvider({ apiKey, baseUrl, children, }: QuotaProviderProps): react_jsx_runtime.JSX.Element;
/**
 * Hook to access the Quota context
 * @throws Error if used outside of QuotaProvider
 */
declare function useQuotaContext(): QuotaContextValue;

/**
 * Progress bar component showing current usage vs limit
 *
 * @example
 * ```tsx
 * <UsageMeter
 *   customerId="cus_123"
 *   feature="ai-summarization"
 *   showUpgradePrompt={true}
 *   upgradeUrl="/pricing"
 * />
 * ```
 */
declare function UsageMeter({ customerId, feature, showUpgradePrompt, upgradeUrl, label, size, className, }: UsageMeterProps): react_jsx_runtime.JSX.Element;

/**
 * Component showing usage history over time
 *
 * @example
 * ```tsx
 * <UsageHistory
 *   customerId="cus_123"
 *   period="last_30_days"
 *   view="table"
 * />
 * ```
 */
declare function UsageHistory({ customerId, period, feature, theme, view, className, }: UsageHistoryProps): react_jsx_runtime.JSX.Element;

/**
 * useQuota hook - Access to the Quota SDK within React components
 */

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
declare function useQuota(): Quota;

/**
 * useUsage hook - Fetch and manage usage data
 */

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
declare function useUsage(options: UseUsageOptions): UseUsageResult;

/**
 * useHistory hook - Fetch usage history data
 */

interface UseHistoryOptions {
    /** Customer ID to fetch history for */
    customerId: string;
    /** Time period */
    period?: 'current_month' | 'last_30_days' | 'last_7_days';
    /** Feature to filter by */
    feature?: string;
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
declare function useHistory(options: UseHistoryOptions): UseHistoryResult;

export { type QuotaContextValue, QuotaProvider, type QuotaProviderProps, type UsageData, UsageHistory, type UsageHistoryProps, UsageMeter, type UsageMeterProps, type UsageRecord, type UseHistoryResult, type UseUsageOptions, type UseUsageResult, useHistory, useQuota, useQuotaContext, useUsage };
