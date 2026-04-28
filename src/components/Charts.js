import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const CustomLineTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip">
        <div className="tooltip-label">{label}</div>
        <div className="tooltip-val">{payload[0].value.toFixed(3)} kWh</div>
      </div>
    );
  }
  return null;
};

const CustomPieTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip">
        <div className="tooltip-label">{payload[0].name}</div>
        <div className="tooltip-val">{payload[0].value.toFixed(3)} kWh</div>
        <div style={{ fontSize: 11, color: '#8892aa', marginTop: 2 }}>
          {payload[0].payload.pct}%
        </div>
      </div>
    );
  }
  return null;
};

function renderCustomLabel({ cx, cy, midAngle, innerRadius, outerRadius, percent }) {
  if (percent < 0.07) return null;
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.55;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central"
      style={{ fontSize: 11, fontWeight: 700, fontFamily: 'DM Mono, monospace' }}>
      {(percent * 100).toFixed(0)}%
    </text>
  );
}

export default function Charts({ hourlyData, metrics }) {
  const { peakHour, totalDailyKwh } = metrics;

  const chartData = hourlyData.map(d => ({
    time: d.time,
    kwh: d.total_kwh,
  }));

  const pieData = metrics.pieData.map(d => ({
    ...d,
    pct: totalDailyKwh > 0 ? ((d.value / totalDailyKwh) * 100).toFixed(1) : '0.0',
  }));

  const peakTime = `${String(peakHour).padStart(2, '0')}:00`;
  const peakVal = hourlyData.find(d => d.time === peakTime)?.total_kwh || 0;

  const tickEvery3 = chartData.filter((_, i) => i % 3 === 0).map(d => d.time);

  return (
    <div>
      <div className="section-label">Energy Analytics</div>
      <div className="charts-grid">
        {/* LINE CHART */}
        <div className="chart-card">
          <div className="chart-header">
            <span className="chart-title">24-Hour Usage Profile</span>
            <span className="chart-badge blue">kWh / hour</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#10d97e" />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#252a38" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="time"
                ticks={tickEvery3}
                tick={{ fill: '#4a5270', fontSize: 11, fontFamily: 'DM Mono, monospace' }}
                axisLine={{ stroke: '#252a38' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#4a5270', fontSize: 11, fontFamily: 'DM Mono, monospace' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={v => v.toFixed(1)}
              />
              <Tooltip content={<CustomLineTooltip />} />
              <ReferenceLine
                x={peakTime}
                stroke="#f59e0b"
                strokeDasharray="4 3"
                strokeWidth={1.5}
                label={{ value: '⚡ Peak', position: 'top', fill: '#f59e0b', fontSize: 10, fontFamily: 'DM Mono, monospace' }}
              />
              <Line
                type="monotone"
                dataKey="kwh"
                stroke="url(#lineGradient)"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 5, fill: '#3b82f6', strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
          <div className="peak-info">
            <span className="peak-dot"></span>
            <span>Peak hour: <span className="peak-value">{peakTime}</span></span>
            <span style={{ color: '#4a5270' }}>•</span>
            <span><span className="peak-value">{peakVal.toFixed(3)} kWh</span> consumed</span>
          </div>
        </div>

        {/* PIE CHART */}
        <div className="chart-card">
          <div className="chart-header">
            <span className="chart-title">Appliance Breakdown</span>
            <span className="chart-badge warning">Daily Total</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                outerRadius={85}
                innerRadius={45}
                dataKey="value"
                labelLine={false}
                label={renderCustomLabel}
                strokeWidth={0}
              >
                {pieData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomPieTooltip />} />
              <Legend
                iconType="circle"
                iconSize={8}
                formatter={(val, entry) => (
                  <span style={{ color: '#8892aa', fontSize: 12 }}>
                    {val} <span style={{ color: entry.color, fontFamily: 'DM Mono, monospace', fontWeight: 600 }}>
                      {entry.payload.pct}%
                    </span>
                  </span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
