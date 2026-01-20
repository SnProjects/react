/**
 * UsageHistory - Table/chart component showing usage over time
 */

import { useHistory } from '../hooks/useHistory';
import type { UsageHistoryProps, UsageRecord } from '../types';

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
export function UsageHistory({
  customerId,
  period = 'current_month',
  feature,
  theme = 'auto',
  view = 'table',
  className = '',
}: UsageHistoryProps) {
  const { records, isLoading, error } = useHistory({ customerId, period, feature });

  // Determine colors based on theme
  const isDark = theme === 'dark' || (theme === 'auto' && typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches);

  const colors = isDark
    ? {
        bg: '#1f2937',
        text: '#f9fafb',
        textMuted: '#9ca3af',
        border: '#374151',
        headerBg: '#111827',
        rowHover: '#374151',
        barBg: '#374151',
        barFill: '#3b82f6',
      }
    : {
        bg: '#ffffff',
        text: '#111827',
        textMuted: '#6b7280',
        border: '#e5e7eb',
        headerBg: '#f9fafb',
        rowHover: '#f3f4f6',
        barBg: '#e5e7eb',
        barFill: '#3b82f6',
      };

  if (error) {
    return (
      <div className={`quota-history quota-history--error ${className}`}>
        <span style={{ color: colors.text }}>Failed to load usage history</span>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div
        className={`quota-history quota-history--loading ${className}`}
        style={{
          backgroundColor: colors.bg,
          borderRadius: '8px',
          padding: '16px',
          border: `1px solid ${colors.border}`,
        }}
      >
        <div style={{ color: colors.textMuted }}>Loading history...</div>
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div
        className={`quota-history quota-history--empty ${className}`}
        style={{
          backgroundColor: colors.bg,
          borderRadius: '8px',
          padding: '24px',
          border: `1px solid ${colors.border}`,
          textAlign: 'center',
        }}
      >
        <span style={{ color: colors.textMuted }}>No usage data for this period</span>
      </div>
    );
  }

  if (view === 'chart') {
    return <UsageHistoryChart records={records} colors={colors} className={className} />;
  }

  return <UsageHistoryTable records={records} colors={colors} className={className} />;
}

interface ChartProps {
  records: UsageRecord[];
  colors: Record<string, string>;
  className: string;
}

function UsageHistoryChart({ records, colors, className }: ChartProps) {
  // Find max for scaling
  const maxTokens = Math.max(...records.map((r) => r.tokensTotal));

  return (
    <div
      className={`quota-history quota-history--chart ${className}`}
      style={{
        backgroundColor: colors.bg,
        borderRadius: '8px',
        padding: '16px',
        border: `1px solid ${colors.border}`,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: '4px',
          height: '120px',
        }}
      >
        {records.map((record) => {
          const height = maxTokens > 0 ? (record.tokensTotal / maxTokens) * 100 : 0;
          return (
            <div
              key={record.date}
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                height: '100%',
                justifyContent: 'flex-end',
              }}
            >
              <div
                style={{
                  width: '100%',
                  maxWidth: '40px',
                  height: `${height}%`,
                  minHeight: height > 0 ? '4px' : '0',
                  backgroundColor: colors.barFill,
                  borderRadius: '4px 4px 0 0',
                  transition: 'height 0.3s ease',
                }}
                title={`${record.date}: ${record.tokensTotal.toLocaleString()} tokens`}
              />
            </div>
          );
        })}
      </div>
      <div
        style={{
          display: 'flex',
          gap: '4px',
          marginTop: '8px',
          fontSize: '0.625rem',
          color: colors.textMuted,
        }}
      >
        {records.map((record, index) => (
          <div
            key={record.date}
            style={{
              flex: 1,
              textAlign: 'center',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {/* Show date for first, last, and middle entries only */}
            {index === 0 || index === records.length - 1 || index === Math.floor(records.length / 2)
              ? formatShortDate(record.date)
              : ''}
          </div>
        ))}
      </div>
    </div>
  );
}

function UsageHistoryTable({ records, colors, className }: ChartProps) {
  return (
    <div
      className={`quota-history quota-history--table ${className}`}
      style={{
        backgroundColor: colors.bg,
        borderRadius: '8px',
        border: `1px solid ${colors.border}`,
        overflow: 'hidden',
      }}
    >
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ backgroundColor: colors.headerBg }}>
            <th style={thStyle(colors)}>Date</th>
            <th style={{ ...thStyle(colors), textAlign: 'right' }}>Tokens</th>
            <th style={{ ...thStyle(colors), textAlign: 'right' }}>Requests</th>
            <th style={{ ...thStyle(colors), textAlign: 'right' }}>Cost</th>
          </tr>
        </thead>
        <tbody>
          {records.map((record) => (
            <tr
              key={record.date}
              style={{ borderBottom: `1px solid ${colors.border}` }}
            >
              <td style={tdStyle(colors)}>{formatDate(record.date)}</td>
              <td style={{ ...tdStyle(colors), textAlign: 'right' }}>
                {record.tokensTotal.toLocaleString()}
              </td>
              <td style={{ ...tdStyle(colors), textAlign: 'right' }}>
                {record.requests.toLocaleString()}
              </td>
              <td style={{ ...tdStyle(colors), textAlign: 'right' }}>
                ${(record.costCents / 100).toFixed(2)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function thStyle(colors: Record<string, string>): React.CSSProperties {
  return {
    padding: '12px 16px',
    textAlign: 'left',
    fontWeight: 600,
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    color: colors.textMuted,
    borderBottom: `1px solid ${colors.border}`,
  };
}

function tdStyle(colors: Record<string, string>): React.CSSProperties {
  return {
    padding: '12px 16px',
    color: colors.text,
    fontSize: '0.875rem',
  };
}

function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  } catch {
    return dateStr;
  }
}

function formatShortDate(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}/${date.getDate()}`;
  } catch {
    return dateStr;
  }
}
