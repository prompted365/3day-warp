import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Terminal, Zap, ArrowRight, CheckCircle2 } from 'lucide-react'
import BuildAgency from './pages/BuildAgency'

function App() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect()
    setMousePosition({
      x: e.clientX - rect.left - rect.width / 2,
      y: e.clientY - rect.top - rect.height / 2
    })
  }

  return (
    <div className="min-h-screen bg-void-black text-gray-200 overflow-hidden">
      {/* Subtle grid background */}
      <div className="fixed inset-0 opacity-[0.015]" style={{
        backgroundImage: 'linear-gradient(rgba(0, 217, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 217, 255, 0.1) 1px, transparent 1px)',
        backgroundSize: '50px 50px'
      }} />
      
      {/* Vignette */}
      <div className="fixed inset-0 bg-gradient-radial from-transparent via-transparent to-void-black pointer-events-none" />
      
      {/* Main content */}
      <div className="relative z-10">
        {/* Nav Bar - Terminal Style */}
        <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-spark-blue/10">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-spark-blue to-spark-purple rounded-md flex items-center justify-center">
                <Terminal className="w-5 h-5 text-white" />
              </div>
              <span className="font-mono text-lg font-semibold tracking-tight">3-DAY AI AGENCY</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-success status-online" />
              <span className="text-xs font-mono text-slate-400">SYSTEM ONLINE</span>
            </div>
          </div>
        </nav>

        {/* Hero Section - Command Center */}
        <section className="min-h-screen flex items-center justify-center px-6 pt-20">
          <div className="max-w-5xl mx-auto">
            {/* Status Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md glass neon-border mb-8"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-spark-blue shimmer" />
              <span className="text-xs font-mono text-spark-blue uppercase tracking-wider">Launch Professional AI Services</span>
            </motion.div>

            {/* Hero Title - Book Cover Inspired */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <h1 className="text-7xl md:text-8xl font-bold mb-4 tracking-tight">
                <span className="block text-white">THE 3-DAY</span>
                <span className="block text-white">AI AGENCY</span>
              </h1>
              <p className="text-3xl md:text-4xl text-spark-blue font-medium tracking-wide mb-8">
                LAUNCH PROFESSIONAL AI SERVICES BY TUESDAY
              </p>
            </motion.div>

            {/* Subtext */}
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="text-lg text-slate-400 mb-12 max-w-2xl leading-relaxed"
            >
              The weekend implementation guide for non-technical entrepreneurs.
              <span className="block mt-2 text-spark-gold font-mono text-sm">$497/mo platform • Deploy in 72 hours</span>
            </motion.p>

            {/* CTA - Magnetic Button */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="flex flex-wrap items-center gap-4 mb-16"
            >
              <motion.button
                onMouseMove={handleMouseMove}
                onMouseLeave={() => setMousePosition({ x: 0, y: 0 })}
                animate={{
                  x: mousePosition.x * 0.08,
                  y: mousePosition.y * 0.08,
                }}
                transition={{ type: "spring", stiffness: 150, damping: 15 }}
                className="group relative px-8 py-4 bg-spark-blue text-void-black rounded-md font-mono font-semibold text-sm uppercase tracking-wider hover:bg-spark-purple transition-colors duration-300 btn-magnetic"
              >
                <span className="flex items-center gap-2">
                  Start 14-Day Trial
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </motion.button>
              
              <button className="px-6 py-4 glass rounded-md text-sm font-mono text-slate-400 hover:text-white hover:border-spark-blue/30 transition-all">
                View Demo
              </button>
            </motion.div>

            {/* Key Metrics - Terminal Output Style */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.7 }}
              className="grid grid-cols-3 gap-6"
            >
              <MetricCard label="BLUEPRINT TIME" value="30 SEC" />
              <MetricCard label="DEPLOY TIME" value="3 DAYS" />
              <MetricCard label="REVENUE SHARE" value="35%" />
            </motion.div>
          </div>
        </section>

        {/* Features Section - System Modules */}
        <section className="py-32 px-6">
          <div className="max-w-6xl mx-auto">
            {/* Section Header */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="mb-20 text-center"
            >
              <div className="inline-block px-3 py-1 rounded-md glass neon-border mb-6">
                <span className="text-xs font-mono text-spark-purple uppercase tracking-wider">Core Systems</span>
              </div>
              <h2 className="text-5xl font-bold mb-4 text-white">
                AUTONOMOUS BY DESIGN
              </h2>
              <p className="text-xl text-slate-400 font-mono">
                AI operators that execute 24/7
              </p>
            </motion.div>

            {/* Feature Grid */}
            <div className="grid md:grid-cols-3 gap-6">
              <SystemModule
                title="BLUEPRINT BUILDER"
                description="30-second website analysis. Auto-generates complete AI receptionist configuration with emergency detection and appointment logic."
                status="operational"
                delay={0}
              />
              <SystemModule
                title="VOICE AI DEPLOY"
                description="Assistable integration. 24/7 call handling with natural language understanding, booking workflows, and CRM sync."
                status="operational"
                delay={0.15}
              />
              <SystemModule
                title="CAMPAIGN ENGINE"
                description="Seasonal triggers, weather automation, database reactivation. Revenue-share model with proven 35% margins."
                status="operational"
                delay={0.3}
              />
            </div>
          </div>
        </section>

        {/* Footer - Terminal Style */}
        <footer className="border-t border-spark-blue/10 py-8 px-6">
          <div className="max-w-7xl mx-auto flex items-center justify-between text-sm font-mono text-slate-400">
            <div>© 2025 PROMPTED FORGE</div>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-success status-online" />
              <span>ALL SYSTEMS OPERATIONAL</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}

// Metric Card Component
function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass p-6 rounded-md border border-spark-blue/10">
      <div className="text-xs font-mono text-slate-400 mb-2">{label}</div>
      <div className="text-3xl font-mono font-bold text-white">{value}</div>
    </div>
  )
}

// System Module Component
function SystemModule({
  title,
  description,
  status,
  delay,
}: {
  title: string
  description: string
  status: string
  delay: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay }}
      viewport={{ once: true }}
      className="glass p-8 rounded-md border border-spark-blue/10 hover:border-spark-blue/30 transition-all group"
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-sm font-mono font-bold text-white tracking-wider">{title}</h3>
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-success" />
          <span className="text-xs font-mono text-success uppercase">{status}</span>
        </div>
      </div>
      <p className="text-sm text-slate-400 leading-relaxed">{description}</p>
    </motion.div>
  )
}

export default App
