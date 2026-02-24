/**
 * @usequota/react Types
 */

export interface QuotaProviderProps {
  /** API key for authentication */
  apiKey: string;
  /** Base URL for the API (defaults to https://api.usequota.dev) */
  baseUrl?: string;
  /** Children to render */
  children: React.ReactNode;
}

export interface QuotaContextValue {
  /** API key */
  apiKey: string;
  /** Base URL */
  baseUrl: string;
  /** Whether the provider is configured */
  isConfigured: boolean;
}

export interface UsageData {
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

export interface UseUsageOptions {
  /** Customer ID to fetch usage for */
  customerId: string;
  /** Feature to filter by */
  feature?: string;
  /** Polling interval in milliseconds (default: disabled) */
  pollInterval?: number;
}

export interface UseUsageResult {
  /** Current usage data */
  data: UsageData | null;
  /** Whether data is loading */
  isLoading: boolean;
  /** Error if any */
  error: Error | null;
  /** Refetch the data */
  refetch: () => Promise<void>;
}

export interface UsageMeterProps {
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

export interface UsageHistoryProps {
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

export interface UsageRecord {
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

export interface UseHistoryResult {
  /** Usage records */
  records: UsageRecord[];
  /** Whether data is loading */
  isLoading: boolean;
  /** Error if any */
  error: Error | null;
  /** Refetch the data */
  refetch: () => Promise<void>;
}
