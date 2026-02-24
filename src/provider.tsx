/**
 * Quota Provider - Context provider for Quota React components
 */

import { createContext, useContext, useMemo } from "react";
import type { QuotaProviderProps, QuotaContextValue } from "./types";

const DEFAULT_BASE_URL = "https://api.usequota.dev";

const QuotaContext = createContext<QuotaContextValue | null>(null);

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
export function QuotaProvider({
  apiKey,
  baseUrl,
  children,
}: QuotaProviderProps) {
  const value = useMemo<QuotaContextValue>(
    () => ({
      apiKey,
      baseUrl: baseUrl || DEFAULT_BASE_URL,
      isConfigured: !!apiKey,
    }),
    [apiKey, baseUrl],
  );

  return (
    <QuotaContext.Provider value={value}>{children}</QuotaContext.Provider>
  );
}

/**
 * Hook to access the Quota context
 * @throws Error if used outside of QuotaProvider
 */
export function useQuotaContext(): QuotaContextValue {
  const context = useContext(QuotaContext);
  if (!context) {
    throw new Error("useQuotaContext must be used within a QuotaProvider");
  }
  return context;
}
