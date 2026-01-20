/**
 * UsageMeter - Progress bar component showing usage vs limit
 */

import { useUsage } from '../hooks/useUsage';
import type { UsageMeterProps } from '../types';

const sizeStyles = {
  sm: {
    container: 'text-xs',
    bar: 'h-1.5',
    label: 'text-xs',
  },
  md: {
    container: 'text-sm',
    bar: 'h-2',
    label: 'text-sm',
  },
  lg: {
    container: 'text-base',
    bar: 'h-3',
    label: 'text-base',
  },
};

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
export function UsageMeter({
  customerId,
  feature,
  showUpgradePrompt = false,
  upgradeUrl,
  label,
  size = 'md',
  className = '',
}: UsageMeterProps) {
  const { data, isLoading, error } = useUsage({ customerId, feature });

  const styles = sizeStyles[size];

  if (error) {
    return (
      <div className={`quota-meter quota-meter--error ${className}`}>
        <span className="quota-meter__error-text">Failed to load usage</span>
      </div>
    );
  }

  if (isLoading || !data) {
    return (
      <div className={`quota-meter quota-meter--loading ${styles.container} ${className}`}>
        <div className={`quota-meter__bar ${styles.bar}`} style={{ backgroundColor: '#e5e7eb' }}>
          <div
            className="quota-meter__bar-fill quota-meter__bar-fill--loading"
            style={{
              width: '30%',
              backgroundColor: '#d1d5db',
              animation: 'pulse 1.5s ease-in-out infinite',
            }}
          />
        </div>
      </div>
    );
  }

  const { tokens, limit, percentUsed, isOverLimit, spendCents } = data;
  const displayLabel = label || (feature ? `${feature} Usage` : 'Usage');

  // Determine bar color based on usage
  let barColor = '#22c55e'; // green
  if (percentUsed >= 90 || isOverLimit) {
    barColor = '#ef4444'; // red
  } else if (percentUsed >= 75) {
    barColor = '#f59e0b'; // amber
  }

  const formattedTokens = tokens.toLocaleString();
  const formattedLimit = limit ? limit.toLocaleString() : null;
  const formattedSpend = `$${(spendCents / 100).toFixed(2)}`;

  return (
    <div className={`quota-meter ${styles.container} ${className}`}>
      <div className="quota-meter__header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
        <span className={`quota-meter__label ${styles.label}`} style={{ fontWeight: 500 }}>
          {displayLabel}
        </span>
        <span className={`quota-meter__value ${styles.label}`} style={{ color: '#6b7280' }}>
          {formattedTokens} {formattedLimit && `/ ${formattedLimit}`} tokens
        </span>
      </div>

      <div
        className={`quota-meter__bar ${styles.bar}`}
        style={{
          backgroundColor: '#e5e7eb',
          borderRadius: '9999px',
          overflow: 'hidden',
        }}
      >
        <div
          className="quota-meter__bar-fill"
          style={{
            width: `${Math.min(100, percentUsed)}%`,
            height: '100%',
            backgroundColor: barColor,
            borderRadius: '9999px',
            transition: 'width 0.3s ease',
          }}
        />
      </div>

      <div className="quota-meter__footer" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
        <span style={{ color: '#6b7280', fontSize: '0.75rem' }}>
          {formattedSpend} spent
        </span>
        {limit && (
          <span style={{ color: '#6b7280', fontSize: '0.75rem' }}>
            {percentUsed.toFixed(0)}% used
          </span>
        )}
      </div>

      {showUpgradePrompt && isOverLimit && (
        <div
          className="quota-meter__upgrade"
          style={{
            marginTop: '8px',
            padding: '8px 12px',
            backgroundColor: '#fef2f2',
            borderRadius: '6px',
            border: '1px solid #fecaca',
          }}
        >
          <span style={{ color: '#991b1b', fontSize: '0.875rem' }}>
            You've reached your usage limit.
            {upgradeUrl && (
              <>
                {' '}
                <a
                  href={upgradeUrl}
                  style={{ color: '#dc2626', textDecoration: 'underline' }}
                >
                  Upgrade your plan
                </a>
              </>
            )}
          </span>
        </div>
      )}

      {showUpgradePrompt && !isOverLimit && percentUsed >= 80 && (
        <div
          className="quota-meter__warning"
          style={{
            marginTop: '8px',
            padding: '8px 12px',
            backgroundColor: '#fffbeb',
            borderRadius: '6px',
            border: '1px solid #fde68a',
          }}
        >
          <span style={{ color: '#92400e', fontSize: '0.875rem' }}>
            You're approaching your usage limit.
            {upgradeUrl && (
              <>
                {' '}
                <a
                  href={upgradeUrl}
                  style={{ color: '#d97706', textDecoration: 'underline' }}
                >
                  Consider upgrading
                </a>
              </>
            )}
          </span>
        </div>
      )}
    </div>
  );
}
