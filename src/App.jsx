import React, { useState, useEffect, useRef } from 'react';
import ThreeScene from './components/ThreeScene';
import GlassUI from './components/GlassUI';
import { Sparkles, ShoppingCart, Cpu, Layers, Activity, Monitor, Shield, Zap, Globe, ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [activeFrame, setActiveFrame] = useState(1);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState(0);
  
  const triggerRef = useRef(null);

  // 1. GSAP ScrollTrigger Setup for Pinned Sequence
  useEffect(() => {
    if (loading) return;

    const frameObj = { frame: 1 };
    
    // Timeline to map progress to frame numbers exactly:
    // 0% -> frame 1
    // 10% -> frame 15
    // 25% -> frame 40
    // 50% -> frame 75
    // 75% -> frame 120
    // 100% -> frame 151
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: triggerRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.5, // 0.5s lag for a premium buttery-smooth feel
        onUpdate: (self) => {
          setScrollProgress(self.progress);
          
          // Calculate active sub-section for nav highlighting
          const p = self.progress;
          if (p < 0.15) setActiveSection(0);      // Hero
          else if (p < 0.40) setActiveSection(1); // Precision Reveal
          else if (p < 0.65) setActiveSection(2); // Engineered Layers
          else if (p < 0.85) setActiveSection(3); // Detail Showcase
          else setActiveSection(4);               // Interface Active
        }
      }
    });

    // Set up linear blocks between coordinates
    tl.to(frameObj, { frame: 15, duration: 0.10, ease: "none" }, 0.00)
      .to(frameObj, { frame: 40, duration: 0.15, ease: "none" }, 0.10)
      .to(frameObj, { frame: 75, duration: 0.25, ease: "none" }, 0.25)
      .to(frameObj, { frame: 120, duration: 0.25, ease: "none" }, 0.50)
      .to(frameObj, { frame: 151, duration: 0.25, ease: "none" }, 0.75);

    // Update state to render canvas texture frame
    tl.eventCallback("onUpdate", () => {
      setActiveFrame(Math.round(frameObj.frame));
    });

    return () => {
      // Clean up triggers on unmount
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, [loading]);

  // Handle navigation bar clicks (scrolling smoothly to targets)
  const handleNavClick = (sectionIndex) => {
    if (sectionIndex <= 4) {
      // Pinned section targets
      const scrollHeight = triggerRef.current.scrollHeight;
      const step = scrollHeight / 5;
      window.scrollTo({
        top: sectionIndex * (scrollHeight / 5),
        behavior: 'smooth'
      });
    } else {
      // Extra sections target
      const targetId = sectionIndex === 5 ? 'specs-section' : sectionIndex === 6 ? 'portfolio-section' : 'cta-section';
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const isPastPinned = scrollProgress >= 0.99;

  return (
    <>
      {/* Preloading Loader Screen */}
      {loading && (
        <div className="loader-screen">
          <div className="loader-glow"></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={24} color="var(--color-accent)" className="spinning-icon" />
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-primary)' }}>
              ZENITH OS
            </h2>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
            Caching display sequence buffers...
          </p>
          <div className="loader-bar-container">
            <div className="loader-bar" style={{ width: `${progress}%` }}></div>
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem', fontWeight: 600 }}>
            {progress}% Loaded
          </span>
        </div>
      )}

      {/* Navigation Header */}
      <header className="glass-panel" style={{
        position: 'fixed',
        top: '1.5rem',
        left: '5%',
        right: '5%',
        height: '4.5rem',
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 2.5rem',
        borderRadius: '50px'
      }}>
        <div 
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}
          onClick={() => handleNavClick(0)}
        >
          <div style={{
            width: '24px',
            height: '24px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-accent) 100%)'
          }} />
          <span style={{ fontWeight: 800, letterSpacing: '0.5px', color: 'var(--color-primary)' }}>
            ZENITH
          </span>
        </div>

        {/* Dynamic Header links */}
        <nav style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }} className="desktop-nav">
          {[
            { name: 'Overview', id: 0 },
            { name: 'Reveal', id: 1 },
            { name: 'Layers', id: 2 },
            { name: 'Showcase', id: 3 },
            { name: 'Interface', id: 4 },
            { name: 'Specifications', id: 5 },
            { name: 'Portfolio', id: 6 }
          ].map((link) => {
            const isSpecsOrPort = link.id >= 5;
            // Determine active state
            let isActive = false;
            if (!isSpecsOrPort) {
              isActive = activeSection === link.id && !isPastPinned;
            } else if (link.id === 5) {
              isActive = isPastPinned; // simplistic highlight, can be refined
            }
            
            return (
              <span
                key={link.name}
                onClick={() => handleNavClick(link.id)}
                style={{
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  color: isActive ? 'var(--color-accent)' : 'var(--text-secondary)',
                  transition: 'var(--transition-fast)',
                  position: 'relative',
                  padding: '0.25rem 0'
                }}
              >
                {link.name}
                {isActive && (
                  <span style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    width: '100%',
                    height: '2px',
                    background: 'var(--color-accent)',
                    borderRadius: '2px'
                  }} />
                )}
              </span>
            );
          })}
        </nav>

        <div>
          <button className="btn-primary" style={{ padding: '0.65rem 1.5rem', fontSize: '0.85rem' }} onClick={() => handleNavClick(7)}>
            <ShoppingCart size={14} /> Pre-order
          </button>
        </div>
      </header>

      {/* R3F Canvas Container (Fixed behind scroll elements) */}
      <div 
        className="canvas-container" 
        style={{ 
          opacity: isPastPinned ? 0.35 : 1.0, 
          transition: 'opacity 0.6s ease',
          pointerEvents: isPastPinned ? 'none' : 'auto' 
        }}
      >
        <ThreeScene 
          onProgress={setProgress}
          onLoaded={() => setLoading(false)}
          scrollProgress={scrollProgress}
          activeFrame={activeFrame}
        />
      </div>

      {/* 2. Pinned Scrolling Wrapper (Animation Plays Here) */}
      <div 
        id="animation-scroll-trigger" 
        ref={triggerRef} 
        style={{ 
          height: '500vh', 
          position: 'relative',
          zIndex: 2
        }}
      >
        {/* Sticky viewport frame to contain text panels */}
        <div style={{ position: 'sticky', top: 0, height: '100vh', width: '100%' }}>
          <GlassUI activeSection={activeSection} isPastPinned={isPastPinned} />
        </div>
      </div>

      {/* 3. ADDITIONAL SECTIONS (Scrolls up after animation finishes) */}
      <main style={{ position: 'relative', zIndex: 10, background: '#f8fafc', borderTop: '1px solid rgba(0,0,0,0.05)' }}>
        
        {/* A. Specifications Section */}
        <section id="specs-section" style={{ padding: '8rem 10%', minHeight: '100vh' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <span className="badge">Detailed Configurations</span>
            <h2 style={{ fontSize: '3rem', fontWeight: 900, marginBottom: '3rem' }} className="text-gradient">
              System Specifications
            </h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
              <div className="glass-panel" style={{ padding: '2rem' }}>
                <Cpu size={32} color="var(--color-accent)" style={{ marginBottom: '1rem' }} />
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>M4 Max SoC Engine</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                  Built on a revolutionary 3nm process. Houses 16 CPU cores, 40 GPU cores, and a 16-core Neural Engine. Engineered for lightning-fast compilation, large language model training, and heavy graphics tasks.
                </p>
              </div>

              <div className="glass-panel" style={{ padding: '2rem' }}>
                <Layers size={32} color="var(--color-accent)" style={{ marginBottom: '1rem' }} />
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>High-Bandwidth Unified Memory</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                  Up to 128GB of LPDDR5X unified system memory. Operating at a peak velocity of 400 GB/s bandwidth, preventing standard latency gaps between CPU registers and GPU processing cores.
                </p>
              </div>

              <div className="glass-panel" style={{ padding: '2rem' }}>
                <Activity size={32} color="var(--color-accent)" style={{ marginBottom: '1rem' }} />
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>Active Cooling Loop</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                  Dual-fan opposing airflow exhaust chassis. Re-engineered silent liquid-metal interface pushes up to 45% more thermal volume without exceeding 22 decibels under heavy developer rendering workloads.
                </p>
              </div>
            </div>

            {/* Specifications Comparison Table */}
            <div className="glass-panel" style={{ marginTop: '4rem', padding: '2.5rem', overflowX: 'auto' }}>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1.5rem', color: 'var(--color-primary)' }}>Zenith Configurations</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid rgba(0,0,0,0.08)' }}>
                    <th style={{ padding: '1rem 0.5rem', fontWeight: 700 }}>Feature</th>
                    <th style={{ padding: '1rem 0.5rem', fontWeight: 700 }}>Zenith Air</th>
                    <th style={{ padding: '1rem 0.5rem', fontWeight: 700 }}>Zenith Studio</th>
                    <th style={{ padding: '1rem 0.5rem', fontWeight: 700 }}>Zenith Extreme</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { feature: 'Processor', air: 'M4 (10-Core)', studio: 'M4 Pro (12-Core)', extreme: 'M4 Max (16-Core)' },
                    { feature: 'Graphics', air: '10-Core GPU', studio: '20-Core GPU', extreme: '40-Core GPU' },
                    { feature: 'Memory Capacity', air: '16 GB / 24 GB', studio: '32 GB / 64 GB', extreme: '64 GB / 128 GB' },
                    { feature: 'SSD Read Speed', air: '5.2 GB/s', studio: '6.8 GB/s', extreme: '8.4 GB/s' },
                    { feature: 'Display Resolution', air: '2.5K Liquid Retina', studio: '3K Liquid Retina XDR', extreme: '3.2K ProMotion XDR' },
                    { feature: 'Battery Capacity', air: 'Up to 18 Hours', studio: 'Up to 22 Hours', extreme: 'Up to 24 Hours' }
                  ].map((row, index) => (
                    <tr key={index} style={{ borderBottom: '1px solid rgba(0,0,0,0.04)' }}>
                      <td style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{row.feature}</td>
                      <td style={{ padding: '1rem 0.5rem', color: 'var(--text-primary)' }}>{row.air}</td>
                      <td style={{ padding: '1rem 0.5rem', color: 'var(--text-primary)' }}>{row.studio}</td>
                      <td style={{ padding: '1rem 0.5rem', color: 'var(--color-accent)', fontWeight: 700 }}>{row.extreme}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* B. Portfolio / Services Section */}
        <section id="portfolio-section" style={{ padding: '8rem 10%', background: '#f1f5f9', minHeight: '100vh' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <span className="badge">Ecosystem Features</span>
            <h2 style={{ fontSize: '3rem', fontWeight: 900, marginBottom: '1.5rem' }} className="text-gradient">
              Built for Modern Workflows
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.15rem', maxWidth: '700px', marginBottom: '4rem', lineHeight: 1.6 }}>
              A suite of software services engineered to leverage Zenith hardware capabilities natively, accelerating compilation, testing, and cloud deployment pipelines.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '2.5rem' }}>
              <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '2.5rem' }}>
                <div style={{ background: 'rgba(2, 132, 199, 0.1)', padding: '0.75rem', borderRadius: '12px', width: 'fit-content' }}>
                  <Zap size={24} color="var(--color-accent)" />
                </div>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 800 }}>Zenith Compile-Accelerate</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                  Distribute heavy code builds across unified local clusters automatically. Reduces XCode and Rust compilation times by up to 70% using on-device machine learning modules.
                </p>
                <a href="#" style={{ color: 'var(--color-accent)', textDecoration: 'none', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.25rem', marginTop: 'auto' }}>
                  Learn about compiling <ArrowUpRight size={14} />
                </a>
              </div>

              <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '2.5rem' }}>
                <div style={{ background: 'rgba(2, 132, 199, 0.1)', padding: '0.75rem', borderRadius: '12px', width: 'fit-content' }}>
                  <Globe size={24} color="var(--color-accent)" />
                </div>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 800 }}>Local Cloud Emulator</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                  Emulate complex Kubernetes clusters and multi-region microservice networks locally. Low-overhead virtualization maximizes local NPU structures to simulate real-world traffic scenarios.
                </p>
                <a href="#" style={{ color: 'var(--color-accent)', textDecoration: 'none', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.25rem', marginTop: 'auto' }}>
                  Explore virtualization <ArrowUpRight size={14} />
                </a>
              </div>

              <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '2.5rem' }}>
                <div style={{ background: 'rgba(2, 132, 199, 0.1)', padding: '0.75rem', borderRadius: '12px', width: 'fit-content' }}>
                  <Shield size={24} color="var(--color-accent)" />
                </div>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 800 }}>Zenith Sandbox Security</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                  Hardware-isolated kernel structures secure API credentials, keys, and private databases. Direct memory protection protocols secure code inputs against script vulnerability scanners.
                </p>
                <a href="#" style={{ color: 'var(--color-accent)', textDecoration: 'none', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.25rem', marginTop: 'auto' }}>
                  Read security protocols <ArrowUpRight size={14} />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* C. Final CTA Section */}
        <section id="cta-section" style={{ padding: '8rem 10%', background: 'linear-gradient(180deg, #f1f5f9 0%, #e2e8f0 100%)', textAlign: 'center' }}>
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <span className="badge">Exclusive Orders Open</span>
            <h2 style={{ fontSize: '3.5rem', fontWeight: 900, marginBottom: '1.5rem', lineHeight: 1.1 }} className="text-gradient">
              Secure Your Zenith Pre-order
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', marginBottom: '2.5rem', lineHeight: 1.6 }}>
              Choose your configuration today. All pre-orders receive a 1-year complimentary subscription to the Zenith Compile-Accelerate cluster suite and free worldwide shipping.
            </p>
            
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center', marginBottom: '4rem' }}>
              <button className="btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1rem' }} onClick={() => alert("Redirecting to secure Checkout...")}>
                Pre-order Now (Starts at $1,999)
              </button>
              <button className="btn-secondary" style={{ padding: '1rem 2.5rem', fontSize: '1rem', background: 'white' }} onClick={() => handleNavClick(0)}>
                Back to Top
              </button>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'center', gap: '3rem', flexWrap: 'wrap', borderTop: '1px solid rgba(0,0,0,0.06)', paddingTop: '3rem' }}>
              <div>
                <h4 style={{ fontSize: '2.25rem', fontWeight: 900, color: 'var(--color-primary)' }}>120Hz</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>ProMotion Display</p>
              </div>
              <div>
                <h4 style={{ fontSize: '2.25rem', fontWeight: 900, color: 'var(--color-primary)' }}>24h</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Battery Velocity</p>
              </div>
              <div>
                <h4 style={{ fontSize: '2.25rem', fontWeight: 900, color: 'var(--color-primary)' }}>3nm</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Silicon Engine</p>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer style={{ padding: '3rem 10%', background: '#0f172a', color: '#94a3b8', fontSize: '0.9rem', textAlign: 'center' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ width: '16px', height: '16px', borderRadius: '50%', background: 'linear-gradient(135deg, #38bdf8 0%, #0369a1 100%)' }} />
              <span style={{ fontWeight: 800, color: 'white' }}>ZENITH</span>
            </div>
            <div>
              &copy; {new Date().getFullYear()} Zenith Technologies Inc. All rights reserved.
            </div>
            <div style={{ display: 'flex', gap: '1.5rem' }}>
              <a href="#" style={{ color: '#94a3b8', textDecoration: 'none' }}>Privacy Policy</a>
              <a href="#" style={{ color: '#94a3b8', textDecoration: 'none' }}>Terms of Service</a>
              <a href="#" style={{ color: '#94a3b8', textDecoration: 'none' }}>Contact</a>
            </div>
          </div>
        </footer>
      </main>

      {/* Navigation and layout CSS */}
      <style>{`
        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% { transform: translateY(0) translateX(-50%); }
          40% { transform: translateY(-8px) translateX(-50%); }
          60% { transform: translateY(-4px) translateX(-50%); }
        }
        @keyframes scrollDot {
          0% { opacity: 1; transform: translate(-50%, 0); }
          100% { opacity: 0; transform: translate(-50%, 8px); }
        }
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
        }
        .spinning-icon {
          animation: spin 6s linear infinite;
        }
        @keyframes spin {
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
}
