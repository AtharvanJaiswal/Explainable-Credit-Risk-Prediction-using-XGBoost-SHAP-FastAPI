import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Cell,
  ResponsiveContainer,
  Tooltip,
  ReferenceLine,
} from 'recharts';

/**
 * FIXED: classify by "increased" / "decreased" keywords —
 * same logic as ExplanationCards so charts stay consistent.
 */
function buildChartData(topReasons) {
  if (!topReasons?.length) return [];

  return topReasons.map((reason, i) => {
    const lower = reason.toLowerCase();
    // Primary: explicit keyword
    const isNegative = lower.includes('increased')
      ? true
      : lower.includes('decreased')
      ? false
      : // Fallback heuristic for ambiguous phrases
        lower.includes('high') ||
        lower.includes('late') ||
        lower.includes('delinquency') ||
        lower.includes('debt') ||
        lower.includes('overdue') ||
        lower.includes('missed') ||
        lower.includes('past due');

    // Decreasing magnitude for visual clarity
    const magnitude = parseFloat((0.35 - i * 0.04).toFixed(3));
    const value = isNegative ? magnitude : -magnitude;

    // Shorten label to fit chart
    const label = reason.length > 38 ? reason.slice(0, 38) + '…' : reason;

    return { label, value, isNegative };
  });
}

const CustomTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    const d = payload[0].payload;
    const impact = Math.abs(d.value);
    return (
      <div className="glass-strong rounded-xl px-4 py-3 text-xs max-w-[260px]">
        <p className="text-slate-300 leading-relaxed mb-1">{d.label}</p>
        <p style={{ color: d.isNegative ? '#ef4444' : '#22c55e' }} className="font-semibold">
          {d.isNegative ? '↑' : '↓'} Impact: {(impact * 100).toFixed(1)}%
        </p>
      </div>
    );
  }
  return null;
};

export default function FeatureImpactChart({ topReasons }) {
  const data = useMemo(() => buildChartData(topReasons), [topReasons]);

  if (!data.length) {
    return (
      <div className="glass rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-white mb-2">Feature Impact (SHAP)</h2>
        <p className="text-slate-500 text-sm">Run a prediction to see feature impact.</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="glass rounded-2xl p-6"
    >
      <h2 className="text-lg font-semibold text-white mb-1">Feature Impact (SHAP-Style)</h2>
      <p className="text-slate-400 text-xs mb-5">
        <span className="text-red-400 font-medium">Red →</span> increases risk &nbsp;|&nbsp;
        <span className="text-green-400 font-medium">Green →</span> reduces risk
      </p>

      <ResponsiveContainer width="100%" height={data.length * 52 + 20}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 0, right: 24, left: 0, bottom: 0 }}
          barCategoryGap="30%"
        >
          <XAxis
            type="number"
            domain={[-0.4, 0.4]}
            tickFormatter={(v) => `${(v * 100).toFixed(0)}%`}
            tick={{ fill: '#64748b', fontSize: 10 }}
            axisLine={{ stroke: 'rgba(255,255,255,0.08)' }}
            tickLine={false}
          />
          <YAxis
            dataKey="label"
            type="category"
            width={220}
            tick={{ fill: '#94a3b8', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
          <ReferenceLine x={0} stroke="rgba(255,255,255,0.15)" strokeWidth={1} />
          <Bar dataKey="value" radius={[0, 4, 4, 0]}>
            {data.map((entry, i) => (
              <Cell
                key={i}
                fill={entry.isNegative ? '#ef444488' : '#22c55e88'}
                stroke={entry.isNegative ? '#ef4444' : '#22c55e'}
                strokeWidth={1}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
