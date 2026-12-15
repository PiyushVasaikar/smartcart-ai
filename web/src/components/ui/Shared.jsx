export function LoadingState({ message = 'Loading...' }) {
  return (
    <div className="loading-state">
      <div className="spinner" />
      {message}
    </div>
  );
}

export function EmptyState({ title = 'Nothing here', description = '', icon = '📭' }) {
  return (
    <div className="empty-state">
      <div style={{ fontSize: 40 }}>{icon}</div>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
    </div>
  );
}

export function ErrorBanner({ message }) {
  if (!message) return null;
  return (
    <div className="error-banner">
      <span>⚠️</span>
      <span>{message}</span>
    </div>
  );
}

export function VerdictBlock({ verdict, reasons = [], score }) {
  if (!verdict) return null;
  const cls = `verdict-block verdict-${verdict.toLowerCase()}`;
  const emoji = verdict === 'BUY' ? '✅' : verdict === 'WAIT' ? '⏳' : '🚫';
  return (
    <div className={cls}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <span style={{ fontSize: 16 }}>{emoji}</span>
        <strong style={{ fontSize: 14 }}>Recommendation: {verdict}</strong>
        {score !== undefined && (
          <span style={{ marginLeft: 'auto', fontSize: 12, color: '#64748b' }}>
            Score: {score}/100
          </span>
        )}
      </div>
      {reasons.map((r, i) => (
        <div key={i} style={{ fontSize: 12, color: '#334155', marginTop: 4 }}>• {r}</div>
      ))}
    </div>
  );
}

export function AuthMeter({ score, label }) {
  const fillCls = score >= 75 ? 'meter-fill fill-emerald' : score >= 50 ? 'meter-fill fill-amber' : 'meter-fill fill-rose';
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 12 }}>
        <span style={{ color: '#64748b' }}>Deal Authenticity</span>
        <strong>{label}</strong>
      </div>
      <div className="meter-bar">
        <div className={fillCls} style={{ width: `${Math.max(5, score)}%` }} />
      </div>
      <div style={{ fontSize: 11, color: '#64748b', marginTop: 3, textAlign: 'right' }}>{score}/100</div>
    </div>
  );
}
