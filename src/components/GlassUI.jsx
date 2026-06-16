import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, Layers, Activity, Sparkles, Zap, CheckCircle, Monitor } from 'lucide-react';

const slideVariants = {
  enter: { opacity: 0, y: 20 },
  center: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } }
};

export default function GlassUI({ activeSection, isPastPinned }) {
  if (isPastPinned) return null;

  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100vh',
      display: 'flex',
      alignItems: 'center',
      padding: '0 10%',
      pointerEvents: 'none'
    }}>
      <div className="section-content" style={{ pointerEvents: 'auto', width: '100%' }}>
        <AnimatePresence mode="wait">
          {activeSection === 0 && (
            <motion.div
              key="hero"
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
            >
              <span className="badge">
                <Sparkles size={12} style={{ marginRight: 4 }} /> The Next Generation
              </span>
              <h1 className="text-gradient" style={{ fontSize: '3.5rem', fontWeight: 900, lineHeight: 1.1, marginBottom: '1.5rem' }}>
                Reimagining <br />Computing
              </h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1.15rem', marginBottom: '2rem', lineHeight: 1.6 }}>
                Witness the synthesis of ultimate hardware engineering and immersive software integration. A masterpiece designed to redefine performance.
              </p>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button className="btn-primary" onClick={() => window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })}>
                  Explore Hardware
                </button>
              </div>
            </motion.div>
          )}

          {activeSection === 1 && (
            <motion.div
              key="reveal"
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
            >
              <span className="badge">
                <Zap size={12} style={{ marginRight: 4 }} /> Uncompromising Design
              </span>
              <h2 className="text-gradient" style={{ fontSize: '2.75rem', fontWeight: 800, marginBottom: '1.5rem' }}>
                Precision Reveal
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: '1.5rem', lineHeight: 1.6 }}>
                Machined from aerospace-grade aluminum. Every millisecond of opening exposes the meticulous alignment of screen and performance layers.
              </p>
              <div className="glass-panel" style={{ padding: '1.25rem', marginTop: '1.5rem' }}>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.95rem' }}>
                    <CheckCircle size={16} color="var(--color-accent)" /> 6.9mm Ultra-thin profiles
                  </li>
                  <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.95rem' }}>
                    <CheckCircle size={16} color="var(--color-accent)" /> 3.2 lbs featherweight chassis
                  </li>
                </ul>
              </div>
            </motion.div>
          )}

          {activeSection === 2 && (
            <motion.div
              key="layers"
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
            >
              <span className="badge">
                <Layers size={12} style={{ marginRight: 4 }} /> Modular Architecture
              </span>
              <h2 className="text-gradient" style={{ fontSize: '2.75rem', fontWeight: 800, marginBottom: '1.5rem' }}>
                Engineered Layers
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: '1.5rem', lineHeight: 1.6 }}>
                An exploded look at components separated in 3D space. Internal components float independently to showcase the architectural layout.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1.5rem' }}>
                <div className="glass-card">
                  <Cpu size={24} color="var(--color-accent)" style={{ marginBottom: '0.5rem' }} />
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.25rem' }}>M4 Max SoC</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>CPU, GPU, and NPU integrated on a single die.</p>
                </div>
                <div className="glass-card">
                  <Activity size={24} color="var(--color-accent)" style={{ marginBottom: '0.5rem' }} />
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.25rem' }}>Dual Airflow</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Opposing fans double thermal output capacity.</p>
                </div>
              </div>
            </motion.div>
          )}

          {activeSection === 3 && (
            <motion.div
              key="showcase"
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
            >
              <span className="badge">
                <Cpu size={12} style={{ marginRight: 4 }} /> Silicon Details
              </span>
              <h2 className="text-gradient" style={{ fontSize: '2.75rem', fontWeight: 800, marginBottom: '1.5rem' }}>
                Extreme Spec Sheet
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: '1.5rem', lineHeight: 1.6 }}>
                Macro lens on the elements driving raw power. Designed to withstand intensive compiler operations, rendering, and immersive calculations.
              </p>
              <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>System Memory</span>
                    <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>128 GB LPDDR5X</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>Storage Velocity</span>
                    <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>8.4 GB/s Read Speed</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeSection === 4 && (
            <motion.div
              key="interface"
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
            >
              <span className="badge">
                <Monitor size={12} style={{ marginRight: 4 }} /> Interactive Ecosystem
              </span>
              <h2 className="text-gradient" style={{ fontSize: '2.75rem', fontWeight: 800, marginBottom: '1.5rem' }}>
                Digital Interface
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: '1.5rem', lineHeight: 1.6 }}>
                The screen activates, launching a seamless Web3 dashboard that integrates your development workspace directly with physical hardware telemetry.
              </p>
              <div className="glass-card" style={{ borderLeft: '4px solid var(--color-accent)' }}>
                <h4 style={{ fontWeight: 700, color: 'var(--color-primary)', marginBottom: '0.25rem' }}>Real-time Telemetry</h4>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Monitor thermal outputs, compiler threads, and memory usage metrics live.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
