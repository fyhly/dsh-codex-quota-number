window.__ModuleLoader__.load({
  id: 'dsh-codex-quota-number',
  factory: (require) => {
    const module = { exports: {} }
    const exports = module.exports
    const React = require('react')
    const { useEffect, useState } = React

const AUTH_STATUS_PATH = '/plugins/dsh-openai-codex/auth/status'
const WEEK_SECONDS = 604800
const POLL_INTERVAL_MS = 60000

function weeklyQuota(value) {
  if (value === null || typeof value !== 'object' || value.status !== 'signed-in') return null
  const limits = value.usage?.rateLimits
  if (!Array.isArray(limits)) return null
  const codex = limits.find(limit => limit?.id === 'codex')
  if (!Array.isArray(codex?.windows)) return null
  const weekly = codex.windows.find(window => window?.windowSeconds === WEEK_SECONDS)
  if (typeof weekly?.remainingPercent !== 'number') return null
  return weekly
}

function formatPercent(value) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(
    Math.min(100, Math.max(0, value)),
  )
}

function formatReset(resetAt) {
  if (typeof resetAt !== 'number') return null
  const date = new Date(resetAt * 1000)
  if (!Number.isFinite(date.getTime())) return null
  return new Intl.DateTimeFormat(undefined, {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
}

function colorFor(percent) {
  if (percent >= 60) return 'var(--dsw-alias-state-success-primary)'
  if (percent >= 40) return 'var(--dsw-alias-state-warn-primary)'
  if (percent >= 20) return '#f97316'
  return 'var(--dsw-alias-state-error-primary)'
}

function QuotaNumber() {
  const [quota, setQuota] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    let disposed = false
    let inFlight = false

    const refresh = async () => {
      if (disposed || inFlight) return
      inFlight = true
      try {
        const response = await fetch(AUTH_STATUS_PATH, {
          method: 'GET',
          credentials: 'same-origin',
          headers: { accept: 'application/json' },
          signal: controller.signal,
        })
        const value = await response.json().catch(() => null)
        if (!disposed) setQuota(response.ok ? weeklyQuota(value) : null)
      } catch {
        if (!disposed && !controller.signal.aborted) setQuota(null)
      } finally {
        inFlight = false
      }
    }

    void refresh()
    const timer = window.setInterval(refresh, POLL_INTERVAL_MS)
    return () => {
      disposed = true
      controller.abort()
      window.clearInterval(timer)
    }
  }, [])

  if (quota === null) return null
  const percent = formatPercent(quota.remainingPercent)
  const reset = formatReset(quota.resetAt)
  const compact = reset === null ? `${percent}%` : `${percent}% · ${reset}`
  const detail = reset === null
    ? `Codex 剩余 ${percent}%`
    : `Codex 剩余 ${percent}%，${reset} 重置`

  return React.createElement('span', {
    role: 'status',
    'aria-label': detail,
    title: detail,
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      height: '28px',
      padding: '0 6px',
      borderRadius: '8px',
      color: colorFor(quota.remainingPercent),
      fontSize: '12px',
      lineHeight: '28px',
      fontVariantNumeric: 'tabular-nums',
      whiteSpace: 'nowrap',
    },
  }, compact)
}

/** Required client service. */
const inject = ['slots']

/** Replace the Codex quota cell with a compact numeric readout. */
function apply(ctx) {
  ctx.effect(() => ctx.slots.inject('conversation.input.right', () => ctx.slots.register(
    { name: 'conversation.input.right', id: 'openai-codex-quota', order: 20, priority: -1 },
    QuotaNumber,
  )))
}

    exports.inject = inject
    exports.apply = apply
    return module.exports
  },
})
