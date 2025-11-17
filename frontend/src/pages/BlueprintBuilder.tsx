import { useState } from 'react'
import { motion } from 'framer-motion'
import { Search, Sparkles, ArrowRight, CheckCircle2, Clock } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore'
import axios from 'axios'

interface AnalysisResult {
  success: boolean
  format: string
  data: any
  processing_time: number
  metadata: any
}

export default function BlueprintBuilder() {
  const navigate = useNavigate()
  const { user, aiTestData } = useStore()
  
  const [url, setUrl] = useState(aiTestData.prospectWebsite || '')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [error, setError] = useState('')

  const validateUrl = (urlString: string) => {
    if (!urlString) return false
    const urlPattern = /^(https?:\/\/)?([A-Za-z0-9-]+\.)+[A-Za-z]{2,6}(\/.*)?$/
    return urlPattern.test(urlString.toLowerCase())
  }

  const handleAnalyze = async () => {
    if (!validateUrl(url)) {
      setError('Please enter a valid website URL')
      return
    }

    setIsAnalyzing(true)
    setError('')
    setResult(null)

    try {
      // Call Python Blueprint Builder backend
      const response = await axios.post('/api/admin/analyze', null, {
        params: { url: url.startsWith('http') ? url : `https://${url}` }
      })

      // Poll for result (since it's queued)
      const taskId = response.data.task_id
      const pollInterval = setInterval(async () => {
        try {
          const statusResponse = await axios.get(`/api/admin/task/${taskId}`)
          
          if (statusResponse.data.status === 'completed') {
            clearInterval(pollInterval)
            setResult(statusResponse.data.result)
            setIsAnalyzing(false)
          } else if (statusResponse.data.status === 'failed') {
            clearInterval(pollInterval)
            setError(statusResponse.data.error || 'Analysis failed')
            setIsAnalyzing(false)
          }
        } catch (err) {
          console.error('Polling error:', err)
        }
      }, 1000)

      // Timeout after 35 seconds
      setTimeout(() => {
        clearInterval(pollInterval)
        if (isAnalyzing) {
          setError('Analysis timed out. Please try again.')
          setIsAnalyzing(false)
        }
      }, 35000)

    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to start analysis')
      setIsAnalyzing(false)
    }
  }

  const handleContinue = () => {
    // Store result and navigate to demo preview
    navigate('/demo-preview')
  }

  return (
    <div className="min-h-screen bg-void-black text-gray-200 overflow-hidden">
      {/* Subtle grid background */}
      <div className="fixed inset-0 opacity-[0.015]" style={{
        backgroundImage: 'linear-gradient(rgba(0, 217, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 217, 255, 0.1) 1px, transparent 1px)',
        backgroundSize: '50px 50px'
      }} />

      {/* Nav Bar */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-spark-blue/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-spark-blue to-spark-purple rounded-md flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-mono text-sm font-semibold tracking-tight">{user?.agencyName || '3-DAY AI AGENCY'}</div>
              <div className="text-xs text-slate-400">Blueprint Builder</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-success status-online" />
            <span className="text-xs font-mono text-slate-400">SYSTEM ONLINE</span>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="relative z-10 pt-28 pb-20 px-6">
        <div className="max-w-4xl mx-auto">
          
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md glass neon-border mb-6">
              <div className="w-1.5 h-1.5 rounded-full bg-spark-blue shimmer" />
              <span className="text-xs font-mono text-spark-blue uppercase tracking-wider">
                {aiTestData.prospectBusiness || 'Website Analysis'}
              </span>
            </div>

            <h1 className="text-5xl md:text-6xl font-bold mb-4 text-white">
              BLUEPRINT BUILDER
            </h1>
            <p className="text-xl text-slate-400 font-mono">
              30-second AI receptionist configuration generator
            </p>
          </motion.div>

          {/* Input Section */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="glass p-8 rounded-md border border-spark-blue/10 mb-8"
          >
            <div className="mb-6">
              <label className="block text-sm font-mono text-slate-400 mb-3">
                Business Website URL:
              </label>
              <div className="flex gap-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && !isAnalyzing && handleAnalyze()}
                    placeholder="https://example-plumbing.com"
                    disabled={isAnalyzing}
                    className="w-full pl-12 pr-4 py-4 bg-slate-900 border border-spark-blue/20 rounded-md text-white placeholder-slate-500 focus:outline-none focus:border-spark-blue transition-colors font-mono"
                  />
                </div>
                <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing || !validateUrl(url)}
                  className="px-8 py-4 bg-spark-blue text-void-black rounded-md font-mono font-semibold text-sm uppercase tracking-wider hover:bg-spark-purple transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isAnalyzing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-void-black border-t-transparent rounded-full animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      Analyze
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
              {error && (
                <p className="text-error text-sm mt-2 font-mono">{error}</p>
              )}
            </div>

            {/* Analysis Timer */}
            {isAnalyzing && (
              <div className="flex items-center gap-3 p-4 glass rounded-md border border-spark-blue/20">
                <Clock className="w-5 h-5 text-spark-blue animate-pulse" />
                <div>
                  <div className="text-sm font-mono text-white">Analysis in progress...</div>
                  <div className="text-xs text-slate-400 font-mono">Target: &lt;30 seconds</div>
                </div>
              </div>
            )}
          </motion.div>

          {/* Results Section */}
          {result && result.success && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              {/* Success Banner */}
              <div className="glass p-6 rounded-md border border-success/30 bg-success/5">
                <div className="flex items-center gap-3 mb-2">
                  <CheckCircle2 className="w-6 h-6 text-success" />
                  <div>
                    <div className="text-lg font-mono font-bold text-white">
                      Analysis Complete
                    </div>
                    <div className="text-sm text-slate-400 font-mono">
                      Processed in {result.processing_time.toFixed(2)}s
                    </div>
                  </div>
                </div>
              </div>

              {/* Key Findings */}
              <div className="glass p-8 rounded-md border border-spark-blue/10">
                <h2 className="text-2xl font-bold text-white mb-6 font-mono">KEY FINDINGS</h2>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="p-6 bg-slate-900/50 rounded-md border border-spark-blue/10">
                    <div className="text-xs font-mono text-slate-400 mb-2">BUSINESS TYPE</div>
                    <div className="text-xl font-mono font-bold text-white">
                      {result.data.business?.type || 'Unknown'}
                    </div>
                  </div>
                  <div className="p-6 bg-slate-900/50 rounded-md border border-spark-blue/10">
                    <div className="text-xs font-mono text-slate-400 mb-2">SERVICES FOUND</div>
                    <div className="text-xl font-mono font-bold text-spark-blue">
                      {result.data.business?.services?.length || 0}
                    </div>
                  </div>
                  <div className="p-6 bg-slate-900/50 rounded-md border border-spark-blue/10">
                    <div className="text-xs font-mono text-slate-400 mb-2">WORKFLOWS GENERATED</div>
                    <div className="text-xl font-mono font-bold text-spark-gold">
                      {result.data.automation?.workflows?.length || 0}
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-between items-center">
                <button
                  onClick={() => {
                    setResult(null)
                    setUrl('')
                  }}
                  className="px-6 py-3 glass rounded-md text-sm font-mono text-slate-400 hover:text-white hover:border-spark-blue/30 transition-all"
                >
                  Analyze Another
                </button>
                <button
                  onClick={handleContinue}
                  className="px-8 py-3 bg-spark-blue text-void-black rounded-md font-mono font-semibold text-sm uppercase tracking-wider hover:bg-spark-purple transition-colors duration-300 flex items-center gap-2"
                >
                  Continue to Demo
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
}
