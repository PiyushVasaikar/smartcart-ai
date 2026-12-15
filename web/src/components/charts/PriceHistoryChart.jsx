import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceLine, ResponsiveContainer, Legend
} from 'recharts';
import { formatMoney, formatDate } from '../../services/utils.js';

function formatTick(ts) {
  const d = new Date(ts);
  return `${d.getDate()} ${d.toLocaleString('en-US', { month: 'short' })}`;
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: '#0f172a', color: '#fff', padding: '8px 12px',
      borderRadius: 8, fontSize: 12
    }}>
      <div style={{ fontWeight: 700 }}>{formatMoney(payload[0]?.value)}</div>
      <div style={{ color: '#94a3b8', marginTop: 2 }}>{formatDate(label)}</div>
    </div>
  );
};

export default function PriceHistoryChart({ history = [], targetPrice = null }) {
  if (!history || history.length < 2) {
    return (
      <div style={{
        height: 220, display: 'flex', alignItems: 'center',
        justifyContent: 'center', color: '#94a3b8', fontSize: 13
      }}>
        Not enough price observations to plot a chart.
      </div>
    );
  }

  const data = history.map(obs => ({
    ts: new Date(obs.checkedAt || obs.timestamp).getTime(),
    price: obs.price
  })).sort((a, b) => a.ts - b.ts);

  const prices = data.map(d => d.price);
  const minP = Math.min(...prices), maxP = Math.max(...prices);
  const padding = Math.max(500, (maxP - minP) * 0.15);
  const yMin = Math.max(0, minP - padding);
  const yMax = maxP + padding;

  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 10, right: 10, bottom: 0, left: 10 }}>
        <defs>
          <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.25} />
            <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
        <XAxis
          dataKey="ts"
          type="number"
          scale="time"
          domain={['dataMin', 'dataMax']}
          tickFormatter={formatTick}
          tick={{ fontSize: 10, fill: '#94a3b8' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          domain={[yMin, yMax]}
          tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`}
          tick={{ fontSize: 10, fill: '#94a3b8' }}
          axisLine={false}
          tickLine={false}
          width={48}
        />
        <Tooltip content={<CustomTooltip />} />
        {targetPrice && (
          <ReferenceLine
            y={targetPrice}
            stroke="#f59e0b"
            strokeDasharray="5 3"
            label={{ value: `Target ₹${Math.round(targetPrice).toLocaleString('en-IN')}`, fill: '#92400e', fontSize: 10, position: 'right' }}
          />
        )}
        <Area
          type="monotone"
          dataKey="price"
          stroke="#4f46e5"
          strokeWidth={2.5}
          fill="url(#priceGrad)"
          dot={{ r: 3.5, fill: '#fff', stroke: '#4f46e5', strokeWidth: 2 }}
          activeDot={{ r: 5, fill: '#4f46e5' }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
