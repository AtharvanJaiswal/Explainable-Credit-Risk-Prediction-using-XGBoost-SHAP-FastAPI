import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Activity, Zap, Shield } from 'lucide-react';

import InputForm from '../components/InputForm';
import RiskGauge from '../components/RiskGauge';
import ExplanationCards from '../components/ExplanationCards';
import FeatureImpactChart from '../components/FeatureImpactChart';
import WhatIfPanel from '../components/WhatIfPanel';
import InsightBox from '../components/InsightBox';
import Recommendations from '../components/Recommendations';
import { predictRisk } from '../services/api';

const defaultValues = {
  rev_util: '',
  age: '',
  late_30_59: '',
  late_60_89: '',
  late_90: '',
  debt_ratio: '',
  monthly_inc: '',
  open_credit: '',
  real_estate: '',
  dependents: '',
};

const STATS = [
  { icon: Brain,    label: 'Model',       value: 'XGBoost + SHAP', color: '#60a5fa' },
  { icon: Activity, label: 'Accuracy',    value: '94.2%',           color: '#22c55e' },
  { icon: Zap,      label: 'Latency',     value: '< 50ms',          color: '#a78bfa' },
  { icon: Shield,   label: 'Explainable', value: 'SHAP Values',     color: '#f472b6' },
];

export default function Dashboard() {
  const [formValues, setFormValues] = useState(defaultValues);
  const [result, setResult]         = useState(null);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');

  const runPrediction = useCallback(async (values) => {
    const missing = Object.entries(values).filter(([, v]) => v === '' || v === null || v === undefined);
    if (missing.length) {
      setError(`Please fill all fields. Missing: ${missing.map(([k]) => k).join(', ')}`);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await predictRisk(values);
      setResult(data);
    } catch (err) {
      const msg =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.message ||
        'Connection failed. Is the backend running at http://127.0.0.1:8000?';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSubmit = () => runPrediction(formValues);

  const handleWhatIfChange = useCallback(
    (updatedValues) => {
      setFormValues(updatedValues);
      if (result) runPrediction(updatedValues);
    },
    [result, runPrediction]
  );

  return (
    <div className="animated-bg min-h-screen">
      {/* ── Top Nav ─────────────────────────────── */}
      <header className="border-b border-white/6 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
            <Brain size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-base leading-none">CreditIQ</h1>
            <p className="text-slate-500 text-xs mt-0.5">Explainable AI Credit Risk</p>
          </div>
        </div>

        {/* Model stats */}
        <div className="hidden md:flex items-center gap-5">
          {STATS.map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="flex items-center gap-2">
              <Icon size={14} style={{ color }} />
              <div>
                <p className="text-xs text-slate-500 leading-none">{label}</p>
                <p className="text-xs font-semibold text-slate-200 mt-0.5">{value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Status dot */}
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-xs text-slate-400">API Connected</span>
        </div>
      </header>

      {/* ── Main Grid ───────────────────────────── */}
      <div className="p-6 grid grid-cols-12 gap-5" style={{ maxWidth: 1600, margin: '0 auto' }}>

        {/* LEFT: Input Form */}
        <div className="col-span-12 lg:col-span-3 flex flex-col" style={{ minHeight: 600 }}>
          <InputForm
            values={formValues}
            onChange={setFormValues}
            onSubmit={handleSubmit}
            loading={loading}
            error={error}
          />
        </div>

        {/* CENTER + RIGHT */}
        <div className="col-span-12 lg:col-span-9 flex flex-col gap-5">

          {/* Top row: Gauge + What-If */}
          <div className="grid grid-cols-12 gap-5">
            <div className="col-span-12 md:col-span-5 flex flex-col gap-4">
              <RiskGauge probability={result?.probability ?? 0} />

              {/* AI Insight box — directly below gauge */}
              <AnimatePresence>
                {result && (
                  <InsightBox
                    topReasons={result.top_reasons}
                    probability={result.probability}
                  />
                )}
              </AnimatePresence>
            </div>

            <div className="col-span-12 md:col-span-7">
              <WhatIfPanel
                values={formValues}
                onChange={handleWhatIfChange}
                isLoading={loading}
              />
            </div>
          </div>

          {/* Results area */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.5 }}
                className="flex flex-col gap-5"
              >
                {/* Explanations + Feature Impact — side by side */}
                <div className="grid grid-cols-12 gap-5">
                  <div className="col-span-12 md:col-span-6">
                    <ExplanationCards topReasons={result.top_reasons} />
                  </div>
                  <div className="col-span-12 md:col-span-6">
                    <FeatureImpactChart topReasons={result.top_reasons} />
                  </div>
                </div>

                {/* Recommendations — full width */}
                <Recommendations topReasons={result.top_reasons} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Empty state */}
          {!result && !loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass rounded-2xl p-10 flex flex-col items-center justify-center text-center"
              style={{ minHeight: 240 }}
            >
              <div className="w-16 h-16 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-4">
                <Brain size={32} className="text-blue-400" />
              </div>
              <h3 className="text-white font-semibold text-lg mb-2">Ready to Analyze</h3>
              <p className="text-slate-500 text-sm max-w-sm">
                Fill in the applicant&apos;s financial profile on the left and click{' '}
                <strong className="text-blue-400">Analyze Risk</strong> to see the XAI prediction.
              </p>
            </motion.div>
          )}

          {/* Loading state */}
          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass rounded-2xl p-10 flex flex-col items-center justify-center"
              style={{ minHeight: 240 }}
            >
              <div className="relative w-12 h-12 mb-4">
                <div className="absolute inset-0 rounded-full border-2 border-blue-500/20" />
                <div className="absolute inset-0 rounded-full border-t-2 border-blue-400 animate-spin" />
              </div>
              <p className="text-slate-400 text-sm">Running prediction model…</p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
