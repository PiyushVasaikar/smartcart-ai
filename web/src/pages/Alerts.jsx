import { useState, useEffect, useCallback } from 'react';
import { api, assetUrl } from '../services/api.js';
import { formatMoney, formatDateTime } from '../services/utils.js';
import { LoadingState, EmptyState, ErrorBanner } from '../components/ui/Shared.jsx';
import { useToast } from '../hooks/useToast.jsx';

const ALERT_ICONS = {
  TARGET_REACHED: '🎯',
  PRICE_DROP: '📉',
  SPIKE_DETECTED: '⚠️'
};

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showUnread, setShowUnread] = useState(false);
  const { showToast } = useToast();

  const loadAlerts = useCallback(() => {
    setLoading(true);
    api.getAlerts({ unreadOnly: showUnread, limit: 50 })
      .then(d => { setAlerts(d.alerts || []); setLoading(false); })
      .catch(e => { setError(e.message); setLoading(false); });
  }, [showUnread]);

  useEffect(loadAlerts, [showUnread]);

  const handleMarkRead = async (id) => {
    try {
      await api.markAlertRead(id);
      setAlerts(prev => prev.map(a => a.id === id ? { ...a, isRead: true } : a));
    } catch (e) { showToast(`⚠️ ${e.message}`); }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.markAllAlertsRead();
      setAlerts(prev => prev.map(a => ({ ...a, isRead: true })));
      showToast('✅ All alerts marked as read');
    } catch (e) { showToast(`⚠️ ${e.message}`); }
  };

  const unreadCount = alerts.filter(a => !a.isRead).length;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700 }}>Price Alerts &amp; Notifications</div>
          {unreadCount > 0 && (
            <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
              {unreadCount} unread alert{unreadCount > 1 ? 's' : ''}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className={`btn btn-sm ${showUnread ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setShowUnread(p => !p)}
          >
            {showUnread ? 'Show All' : 'Unread Only'}
          </button>
          {unreadCount > 0 && (
            <button className="btn btn-secondary btn-sm" onClick={handleMarkAllRead}>
              Mark All Read
            </button>
          )}
        </div>
      </div>

      {loading ? <LoadingState message="Loading alerts..." /> :
        error ? <ErrorBanner message={error} /> :
        alerts.length === 0 ? (
          <EmptyState
            title="No Alerts"
            description="Alerts are generated when your watchlisted products hit target prices or show suspicious price spikes."
            icon="⚡"
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {alerts.map(alert => (
              <div
                key={alert.id}
                className="card"
                style={{
                  opacity: alert.isRead ? 0.65 : 1,
                  borderLeft: `4px solid ${alert.type === 'TARGET_REACHED' ? '#10b981' : alert.type === 'SPIKE_DETECTED' ? '#ef4444' : '#f59e0b'}`
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                  {alert.watchlistItem?.product?.imageUrl && (
                    <img
                      src={assetUrl(alert.watchlistItem.product.imageUrl)}
                      alt={alert.watchlistItem?.product?.title}
                      style={{ width: 44, height: 44, objectFit: 'contain', borderRadius: 8, background: '#fff', border: '1px solid #e2e8f0', padding: 3, flexShrink: 0 }}
                    />
                  )}
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 18 }}>{ALERT_ICONS[alert.type] || '📢'}</span>
                      <strong style={{ fontSize: 13 }}>
                        {alert.watchlistItem?.product?.title?.slice(0, 60)}
                      </strong>
                      {alert.watchlistItem?.product?.url && (
                        <a
                          href={alert.watchlistItem.product.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ fontSize: 11, fontWeight: 700, color: '#4f46e5', textDecoration: 'none' }}
                        >
                          Open Store →
                        </a>
                      )}
                      {!alert.isRead && (
                        <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#4f46e5', display: 'inline-block' }} />
                      )}
                    </div>
                    <p style={{ fontSize: 12, color: '#334155', marginBottom: 6 }}>{alert.message}</p>
                    <div style={{ fontSize: 11, color: '#94a3b8', display: 'flex', gap: 16 }}>
                      <span>Triggered: {formatMoney(alert.triggeredPrice)}</span>
                      {alert.targetPrice && <span>Target: {formatMoney(alert.targetPrice)}</span>}
                      <span>{formatDateTime(alert.triggeredAt)}</span>
                    </div>
                  </div>
                  {!alert.isRead && (
                    <button className="btn btn-secondary btn-sm" onClick={() => handleMarkRead(alert.id)}>
                      Mark Read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
    </div>
  );
}
