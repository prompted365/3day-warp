import { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Sparkles, ArrowRight, Clock } from 'lucide-react'
import { useStore } from '../store/useStore'
import axios from 'axios'

export default function BuildAgency() {
  const navigate = useNavigate()
  const setUser = useStore((state) => state.setUser)
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    agencyName: ''
  })
  
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      // Call backend API to create account
      const response = await axios.post('/api/auth/build-agency', formData)
      
      // Backend auto-generates password and sends email
      // Backend sets session cookie
      // We just store user data locally
      setUser({
        id: response.data.userId,
        name: formData.name,
        email: formData.email,
        agencyName: formData.agencyName,
        isActivated: false
      })

      // Navigate to spark reveal
      navigate('/spark')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.')
      setIsSubmitting(false)
    }
  }

  return (
      <div className="min-h-screen bg-void-black text-gray-200 overflow-hidden flex items-center justify-center px-6">
      {/* Subtle grid background */}
      <div className="fixed inset-0 opacity-[0.015]" style={{
        backgroundImage: 'linear-gradient(rgba(0, 217, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 217, 255, 0.1) 1px, transparent 1px)',
        backgroundSize: '50px 50px'
      }} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 max-w-md w-full"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md glass neon-border mb-6"
          >
            <Sparkles className="w-4 h-4 text-spark-blue" />
            <span className="text-xs font-mono text-spark-blue uppercase tracking-wider">Build Your Agency</span>
          </motion.div>

          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-white">
            Let's Get Started
          </h1>
          <p className="text-slate-400">
            We need a few details to build your agency
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="glass p-8 rounded-md border border-spark-blue/10">
          {/* Name Field */}
          <div className="mb-6">
            <label htmlFor="name" className="block text-sm font-mono text-slate-400 mb-2">
              Your name:
            </label>
            <input
              type="text"
              id="name"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="John"
              className="w-full px-4 py-3 bg-slate-900 border border-spark-blue/20 rounded-md text-white placeholder-slate-500 focus:outline-none focus:border-spark-blue transition-colors"
            />
          </div>

          {/* Email Field */}
          <div className="mb-6">
            <label htmlFor="email" className="block text-sm font-mono text-slate-400 mb-2">
              Your email:
            </label>
            <input
              type="email"
              id="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="john@example.com"
              className="w-full px-4 py-3 bg-slate-900 border border-spark-blue/20 rounded-md text-white placeholder-slate-500 focus:outline-none focus:border-spark-blue transition-colors"
            />
          </div>

          {/* Agency Name Field */}
          <div className="mb-6">
            <label htmlFor="agencyName" className="block text-sm font-mono text-slate-400 mb-2">
              Your agency name:
            </label>
            <input
              type="text"
              id="agencyName"
              required
              value={formData.agencyName}
              onChange={(e) => setFormData({ ...formData, agencyName: e.target.value })}
              placeholder="Smith AI Solutions"
              className="w-full px-4 py-3 bg-slate-900 border border-spark-blue/20 rounded-md text-white placeholder-slate-500 focus:outline-none focus:border-spark-blue transition-colors"
            />
            <p className="text-xs text-slate-500 mt-2 font-mono">
              💡 Examples: "Austin AI", "Miller AI Agency"
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-3 bg-error/10 border border-error/30 rounded-md">
              <p className="text-sm text-error">{error}</p>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 bg-spark-blue text-void-black rounded-md font-mono font-semibold text-sm uppercase tracking-wider hover:bg-spark-purple transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-void-black border-t-transparent rounded-full animate-spin" />
                Building...
              </>
            ) : (
              <>
                Build My Agency
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {/* Time Estimate */}
          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-500 font-mono">
            <Clock className="w-3 h-3" />
            <span>Takes 2 minutes</span>
          </div>
        </form>
      </motion.div>
    </div>
  )
}
