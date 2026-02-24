// src/provider.tsx
import { createContext, useContext, useMemo } from "react";
import { jsx } from "react/jsx-runtime";
var DEFAULT_BASE_URL = "https://api.usequota.dev";
var QuotaContext = createContext(null);
function QuotaProvider({
  apiKey,
  baseUrl,
  children
}) {
  const value = useMemo(
    () => ({
      apiKey,
      baseUrl: baseUrl || DEFAULT_BASE_URL,
      isConfigured: !!apiKey
    }),
    [apiKey, baseUrl]
  );
  return /* @__PURE__ */ jsx(QuotaContext.Provider, { value, children });
}
function useQuotaContext() {
  const context = useContext(QuotaContext);
  if (!context) {
    throw new Error("useQuotaContext must be used within a QuotaProvider");
  }
  return context;
}

// src/hooks/useUsage.ts
import { useState, useEffect, useCallback, useRef } from "react";

// src/hooks/useQuota.ts
import { useMemo as useMemo2 } from "react";
import { Quota } from "@quotadev/sdk";
function useQuota() {
  const { apiKey, baseUrl } = useQuotaContext();
  const quota = useMemo2(() => {
    return new Quota({ apiKey, baseUrl });
  }, [apiKey, baseUrl]);
  return quota;
}

// src/hooks/useUsage.ts
function useUsage(options) {
  const { customerId, feature, pollInterval } = options;
  const quota = useQuota();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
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
        feature
      });
      if (!isMountedRef.current) return;
      const usage = result.usage;
      if (usage) {
        const limit = usage.limit ?? 0;
        const percentUsed = limit > 0 ? Math.min(100, usage.tokens / limit * 100) : 0;
        setData({
          tokens: usage.tokens,
          limit: usage.limit,
          spendCents: usage.spendCents,
          spendLimitCents: usage.spendLimitCents,
          percentUsed,
          isOverLimit: !result.allowed
        });
      } else {
        setData({
          tokens: 0,
          spendCents: 0,
          percentUsed: 0,
          isOverLimit: false
        });
      }
    } catch (err) {
      if (!isMountedRef.current) return;
      setError(err instanceof Error ? err : new Error("Failed to fetch usage"));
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
    refetch: fetchUsage
  };
}

// src/components/UsageMeter.tsx
import { Fragment, jsx as jsx2, jsxs } from "react/jsx-runtime";
var sizeStyles = {
  sm: {
    container: "text-xs",
    bar: "h-1.5",
    label: "text-xs"
  },
  md: {
    container: "text-sm",
    bar: "h-2",
    label: "text-sm"
  },
  lg: {
    container: "text-base",
    bar: "h-3",
    label: "text-base"
  }
};
function UsageMeter({
  customerId,
  feature,
  showUpgradePrompt = false,
  upgradeUrl,
  label,
  size = "md",
  className = ""
}) {
  const { data, isLoading, error } = useUsage({ customerId, feature });
  const styles = sizeStyles[size];
  if (error) {
    return /* @__PURE__ */ jsx2("div", { className: `quota-meter quota-meter--error ${className}`, children: /* @__PURE__ */ jsx2("span", { className: "quota-meter__error-text", children: "Failed to load usage" }) });
  }
  if (isLoading || !data) {
    return /* @__PURE__ */ jsx2("div", { className: `quota-meter quota-meter--loading ${styles.container} ${className}`, children: /* @__PURE__ */ jsx2("div", { className: `quota-meter__bar ${styles.bar}`, style: { backgroundColor: "#e5e7eb" }, children: /* @__PURE__ */ jsx2(
      "div",
      {
        className: "quota-meter__bar-fill quota-meter__bar-fill--loading",
        style: {
          width: "30%",
          backgroundColor: "#d1d5db",
          animation: "pulse 1.5s ease-in-out infinite"
        }
      }
    ) }) });
  }
  const { tokens, limit, percentUsed, isOverLimit, spendCents } = data;
  const displayLabel = label || (feature ? `${feature} Usage` : "Usage");
  let barColor = "#22c55e";
  if (percentUsed >= 90 || isOverLimit) {
    barColor = "#ef4444";
  } else if (percentUsed >= 75) {
    barColor = "#f59e0b";
  }
  const formattedTokens = tokens.toLocaleString();
  const formattedLimit = limit ? limit.toLocaleString() : null;
  const formattedSpend = `$${(spendCents / 100).toFixed(2)}`;
  return /* @__PURE__ */ jsxs("div", { className: `quota-meter ${styles.container} ${className}`, children: [
    /* @__PURE__ */ jsxs("div", { className: "quota-meter__header", style: { display: "flex", justifyContent: "space-between", marginBottom: "4px" }, children: [
      /* @__PURE__ */ jsx2("span", { className: `quota-meter__label ${styles.label}`, style: { fontWeight: 500 }, children: displayLabel }),
      /* @__PURE__ */ jsxs("span", { className: `quota-meter__value ${styles.label}`, style: { color: "#6b7280" }, children: [
        formattedTokens,
        " ",
        formattedLimit && `/ ${formattedLimit}`,
        " tokens"
      ] })
    ] }),
    /* @__PURE__ */ jsx2(
      "div",
      {
        className: `quota-meter__bar ${styles.bar}`,
        style: {
          backgroundColor: "#e5e7eb",
          borderRadius: "9999px",
          overflow: "hidden"
        },
        children: /* @__PURE__ */ jsx2(
          "div",
          {
            className: "quota-meter__bar-fill",
            style: {
              width: `${Math.min(100, percentUsed)}%`,
              height: "100%",
              backgroundColor: barColor,
              borderRadius: "9999px",
              transition: "width 0.3s ease"
            }
          }
        )
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "quota-meter__footer", style: { display: "flex", justifyContent: "space-between", marginTop: "4px" }, children: [
      /* @__PURE__ */ jsxs("span", { style: { color: "#6b7280", fontSize: "0.75rem" }, children: [
        formattedSpend,
        " spent"
      ] }),
      limit && /* @__PURE__ */ jsxs("span", { style: { color: "#6b7280", fontSize: "0.75rem" }, children: [
        percentUsed.toFixed(0),
        "% used"
      ] })
    ] }),
    showUpgradePrompt && isOverLimit && /* @__PURE__ */ jsx2(
      "div",
      {
        className: "quota-meter__upgrade",
        style: {
          marginTop: "8px",
          padding: "8px 12px",
          backgroundColor: "#fef2f2",
          borderRadius: "6px",
          border: "1px solid #fecaca"
        },
        children: /* @__PURE__ */ jsxs("span", { style: { color: "#991b1b", fontSize: "0.875rem" }, children: [
          "You've reached your usage limit.",
          upgradeUrl && /* @__PURE__ */ jsxs(Fragment, { children: [
            " ",
            /* @__PURE__ */ jsx2(
              "a",
              {
                href: upgradeUrl,
                style: { color: "#dc2626", textDecoration: "underline" },
                children: "Upgrade your plan"
              }
            )
          ] })
        ] })
      }
    ),
    showUpgradePrompt && !isOverLimit && percentUsed >= 80 && /* @__PURE__ */ jsx2(
      "div",
      {
        className: "quota-meter__warning",
        style: {
          marginTop: "8px",
          padding: "8px 12px",
          backgroundColor: "#fffbeb",
          borderRadius: "6px",
          border: "1px solid #fde68a"
        },
        children: /* @__PURE__ */ jsxs("span", { style: { color: "#92400e", fontSize: "0.875rem" }, children: [
          "You're approaching your usage limit.",
          upgradeUrl && /* @__PURE__ */ jsxs(Fragment, { children: [
            " ",
            /* @__PURE__ */ jsx2(
              "a",
              {
                href: upgradeUrl,
                style: { color: "#d97706", textDecoration: "underline" },
                children: "Consider upgrading"
              }
            )
          ] })
        ] })
      }
    )
  ] });
}

// src/hooks/useHistory.ts
import { useState as useState2, useEffect as useEffect2, useCallback as useCallback2, useRef as useRef2 } from "react";
function getPeriodDates(period) {
  const now = /* @__PURE__ */ new Date();
  const endDate = new Date(now);
  let startDate;
  switch (period) {
    case "last_7_days":
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 7);
      break;
    case "last_30_days":
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 30);
      break;
    case "current_month":
    default:
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
  }
  return { startDate, endDate };
}
function useHistory(options) {
  const { customerId, period = "current_month" } = options;
  const quota = useQuota();
  const [records, setRecords] = useState2([]);
  const [isLoading, setIsLoading] = useState2(true);
  const [error, setError] = useState2(null);
  const isMountedRef = useRef2(true);
  const fetchHistory = useCallback2(async () => {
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
        endDate
      });
      if (!isMountedRef.current) return;
      setRecords(
        result.records.map((r) => ({
          date: r.date,
          tokensIn: r.tokensIn,
          tokensOut: r.tokensOut,
          tokensTotal: r.tokensTotal,
          costCents: r.costCents,
          requests: r.requests
        }))
      );
    } catch (err) {
      if (!isMountedRef.current) return;
      setError(err instanceof Error ? err : new Error("Failed to fetch history"));
    } finally {
      if (isMountedRef.current) {
        setIsLoading(false);
      }
    }
  }, [quota, customerId, period]);
  useEffect2(() => {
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
    refetch: fetchHistory
  };
}

// src/components/UsageHistory.tsx
import { jsx as jsx3, jsxs as jsxs2 } from "react/jsx-runtime";
function UsageHistory({
  customerId,
  period = "current_month",
  feature,
  theme = "auto",
  view = "table",
  className = ""
}) {
  const { records, isLoading, error } = useHistory({ customerId, period, feature });
  const isDark = theme === "dark" || theme === "auto" && typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  const colors = isDark ? {
    bg: "#1f2937",
    text: "#f9fafb",
    textMuted: "#9ca3af",
    border: "#374151",
    headerBg: "#111827",
    rowHover: "#374151",
    barBg: "#374151",
    barFill: "#3b82f6"
  } : {
    bg: "#ffffff",
    text: "#111827",
    textMuted: "#6b7280",
    border: "#e5e7eb",
    headerBg: "#f9fafb",
    rowHover: "#f3f4f6",
    barBg: "#e5e7eb",
    barFill: "#3b82f6"
  };
  if (error) {
    return /* @__PURE__ */ jsx3("div", { className: `quota-history quota-history--error ${className}`, children: /* @__PURE__ */ jsx3("span", { style: { color: colors.text }, children: "Failed to load usage history" }) });
  }
  if (isLoading) {
    return /* @__PURE__ */ jsx3(
      "div",
      {
        className: `quota-history quota-history--loading ${className}`,
        style: {
          backgroundColor: colors.bg,
          borderRadius: "8px",
          padding: "16px",
          border: `1px solid ${colors.border}`
        },
        children: /* @__PURE__ */ jsx3("div", { style: { color: colors.textMuted }, children: "Loading history..." })
      }
    );
  }
  if (records.length === 0) {
    return /* @__PURE__ */ jsx3(
      "div",
      {
        className: `quota-history quota-history--empty ${className}`,
        style: {
          backgroundColor: colors.bg,
          borderRadius: "8px",
          padding: "24px",
          border: `1px solid ${colors.border}`,
          textAlign: "center"
        },
        children: /* @__PURE__ */ jsx3("span", { style: { color: colors.textMuted }, children: "No usage data for this period" })
      }
    );
  }
  if (view === "chart") {
    return /* @__PURE__ */ jsx3(UsageHistoryChart, { records, colors, className });
  }
  return /* @__PURE__ */ jsx3(UsageHistoryTable, { records, colors, className });
}
function UsageHistoryChart({ records, colors, className }) {
  const maxTokens = Math.max(...records.map((r) => r.tokensTotal));
  return /* @__PURE__ */ jsxs2(
    "div",
    {
      className: `quota-history quota-history--chart ${className}`,
      style: {
        backgroundColor: colors.bg,
        borderRadius: "8px",
        padding: "16px",
        border: `1px solid ${colors.border}`
      },
      children: [
        /* @__PURE__ */ jsx3(
          "div",
          {
            style: {
              display: "flex",
              alignItems: "flex-end",
              gap: "4px",
              height: "120px"
            },
            children: records.map((record) => {
              const height = maxTokens > 0 ? record.tokensTotal / maxTokens * 100 : 0;
              return /* @__PURE__ */ jsx3(
                "div",
                {
                  style: {
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    height: "100%",
                    justifyContent: "flex-end"
                  },
                  children: /* @__PURE__ */ jsx3(
                    "div",
                    {
                      style: {
                        width: "100%",
                        maxWidth: "40px",
                        height: `${height}%`,
                        minHeight: height > 0 ? "4px" : "0",
                        backgroundColor: colors.barFill,
                        borderRadius: "4px 4px 0 0",
                        transition: "height 0.3s ease"
                      },
                      title: `${record.date}: ${record.tokensTotal.toLocaleString()} tokens`
                    }
                  )
                },
                record.date
              );
            })
          }
        ),
        /* @__PURE__ */ jsx3(
          "div",
          {
            style: {
              display: "flex",
              gap: "4px",
              marginTop: "8px",
              fontSize: "0.625rem",
              color: colors.textMuted
            },
            children: records.map((record, index) => /* @__PURE__ */ jsx3(
              "div",
              {
                style: {
                  flex: 1,
                  textAlign: "center",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap"
                },
                children: index === 0 || index === records.length - 1 || index === Math.floor(records.length / 2) ? formatShortDate(record.date) : ""
              },
              record.date
            ))
          }
        )
      ]
    }
  );
}
function UsageHistoryTable({ records, colors, className }) {
  return /* @__PURE__ */ jsx3(
    "div",
    {
      className: `quota-history quota-history--table ${className}`,
      style: {
        backgroundColor: colors.bg,
        borderRadius: "8px",
        border: `1px solid ${colors.border}`,
        overflow: "hidden"
      },
      children: /* @__PURE__ */ jsxs2("table", { style: { width: "100%", borderCollapse: "collapse" }, children: [
        /* @__PURE__ */ jsx3("thead", { children: /* @__PURE__ */ jsxs2("tr", { style: { backgroundColor: colors.headerBg }, children: [
          /* @__PURE__ */ jsx3("th", { style: thStyle(colors), children: "Date" }),
          /* @__PURE__ */ jsx3("th", { style: { ...thStyle(colors), textAlign: "right" }, children: "Tokens" }),
          /* @__PURE__ */ jsx3("th", { style: { ...thStyle(colors), textAlign: "right" }, children: "Requests" }),
          /* @__PURE__ */ jsx3("th", { style: { ...thStyle(colors), textAlign: "right" }, children: "Cost" })
        ] }) }),
        /* @__PURE__ */ jsx3("tbody", { children: records.map((record) => /* @__PURE__ */ jsxs2(
          "tr",
          {
            style: { borderBottom: `1px solid ${colors.border}` },
            children: [
              /* @__PURE__ */ jsx3("td", { style: tdStyle(colors), children: formatDate(record.date) }),
              /* @__PURE__ */ jsx3("td", { style: { ...tdStyle(colors), textAlign: "right" }, children: record.tokensTotal.toLocaleString() }),
              /* @__PURE__ */ jsx3("td", { style: { ...tdStyle(colors), textAlign: "right" }, children: record.requests.toLocaleString() }),
              /* @__PURE__ */ jsxs2("td", { style: { ...tdStyle(colors), textAlign: "right" }, children: [
                "$",
                (record.costCents / 100).toFixed(2)
              ] })
            ]
          },
          record.date
        )) })
      ] })
    }
  );
}
function thStyle(colors) {
  return {
    padding: "12px 16px",
    textAlign: "left",
    fontWeight: 600,
    fontSize: "0.75rem",
    textTransform: "uppercase",
    color: colors.textMuted,
    borderBottom: `1px solid ${colors.border}`
  };
}
function tdStyle(colors) {
  return {
    padding: "12px 16px",
    color: colors.text,
    fontSize: "0.875rem"
  };
}
function formatDate(dateStr) {
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  } catch {
    return dateStr;
  }
}
function formatShortDate(dateStr) {
  try {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}/${date.getDate()}`;
  } catch {
    return dateStr;
  }
}
export {
  QuotaProvider,
  UsageHistory,
  UsageMeter,
  useHistory,
  useQuota,
  useQuotaContext,
  useUsage
};
//# sourceMappingURL=index.js.map