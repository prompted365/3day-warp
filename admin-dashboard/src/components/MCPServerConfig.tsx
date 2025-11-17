/**
 * MCPServerConfig - Configure MCP servers for agency orchestration
 * Features: Add servers, test connections, animated handshake visualization
 */

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Server, Check, X, Loader2, Zap, AlertCircle, Plus } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { McpServer } from '@/types/domain'
import { cn } from '@/lib/utils'
import { keyMintedConfetti } from '@/lib/confetti'

interface MCPServerConfigProps {
  servers?: McpServer[]
  onAdd?: (server: Omit<McpServer, 'id' | 'createdAt' | 'lastHealthCheck'>) => void
  onTest?: (serverId: string) => Promise<boolean>
  className?: string
}

const MOCK_SERVERS: McpServer[] = [
  {
    id: 'mcp-1',
    name: 'Global Blueprint MCP',
    baseUrl: 'https://mcp.forge.ai/blueprint',
    scopes: ['blueprint', 'analysis'],
    capabilities: ['analyze', 'generate', 'validate'],
    status: 'CONNECTED',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7),
    lastHealthCheck: new Date(),
  },
  {
    id: 'mcp-2',
    name: 'Campaign Engine MCP',
    baseUrl: 'https://mcp.forge.ai/campaign',
    scopes: ['campaign', 'outreach'],
    capabilities: ['create', 'schedule', 'monitor'],
    status: 'CONNECTED',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3),
    lastHealthCheck: new Date(Date.now() - 1000 * 60 * 30),
  },
]

export function MCPServerConfig({ servers = MOCK_SERVERS, onAdd, onTest, className }: MCPServerConfigProps) {
  const [isAdding, setIsAdding] = useState(false)
  const [testingId, setTestingId] = useState<string | null>(null)
  const [testResults, setTestResults] = useState<Record<string, { success: boolean; message: string }>>({})

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    baseUrl: '',
    apiKeyRef: '',
    scopes: '',
    healthEndpoint: '/health',
    capabilities: '',
  })

  const handleTest = async (serverId: string) => {
    setTestingId(serverId)
    setTestResults((prev) => ({ ...prev, [serverId]: { success: false, message: 'Testing...' } }))

    // Simulate connection test
    setTimeout(() => {
      const success = Math.random() > 0.2 // 80% success rate for demo
      setTestResults((prev) => ({
        ...prev,
        [serverId]: {
          success,
          message: success ? 'Connection successful ✓' : 'Connection failed - check endpoint',
        },
      }))
      setTestingId(null)

      if (success) {
        keyMintedConfetti()
      }
    }, 2000)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const newServer: Omit<McpServer, 'id' | 'createdAt' | 'lastHealthCheck'> = {
      name: formData.name,
      baseUrl: formData.baseUrl,
      apiKeyRef: formData.apiKeyRef || undefined,
      scopes: formData.scopes.split(',').map((s) => s.trim()),
      healthEndpoint: formData.healthEndpoint || undefined,
      capabilities: formData.capabilities.split(',').map((s) => s.trim()),
      status: 'PENDING',
    }

    onAdd?.(newServer)

    // Reset form
    setFormData({
      name: '',
      baseUrl: '',
      apiKeyRef: '',
      scopes: '',
      healthEndpoint: '/health',
      capabilities: '',
    })
    setIsAdding(false)
  }

  return (
    <div className={cn('space-y-4', className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-mono font-bold">MCP Server Configuration</h2>
          <p className="text-sm text-muted-foreground font-mono">
            Model Context Protocol integration endpoints
          </p>
        </div>
        <Button
          onClick={() => setIsAdding(true)}
          className="btn-magnetic neon-border"
          disabled={isAdding}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Server
        </Button>
      </div>

      {/* Add Server Form */}
      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            <Card className="p-6 glass neon-border-purple">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name" className="font-mono text-xs">
                      Server Name
                    </Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Blueprint MCP"
                      required
                      className="font-mono"
                    />
                  </div>
                  <div>
                    <Label htmlFor="baseUrl" className="font-mono text-xs">
                      Base URL
                    </Label>
                    <Input
                      id="baseUrl"
                      value={formData.baseUrl}
                      onChange={(e) => setFormData({ ...formData, baseUrl: e.target.value })}
                      placeholder="https://mcp.example.com"
                      required
                      className="font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="scopes" className="font-mono text-xs">
                      Scopes (comma-separated)
                    </Label>
                    <Input
                      id="scopes"
                      value={formData.scopes}
                      onChange={(e) => setFormData({ ...formData, scopes: e.target.value })}
                      placeholder="blueprint, analysis"
                      className="font-mono"
                    />
                  </div>
                  <div>
                    <Label htmlFor="capabilities" className="font-mono text-xs">
                      Capabilities (comma-separated)
                    </Label>
                    <Input
                      id="capabilities"
                      value={formData.capabilities}
                      onChange={(e) => setFormData({ ...formData, capabilities: e.target.value })}
                      placeholder="analyze, generate"
                      className="font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="apiKeyRef" className="font-mono text-xs">
                      API Key Reference (optional)
                    </Label>
                    <Input
                      id="apiKeyRef"
                      value={formData.apiKeyRef}
                      onChange={(e) => setFormData({ ...formData, apiKeyRef: e.target.value })}
                      placeholder="env:MCP_API_KEY"
                      className="font-mono"
                    />
                  </div>
                  <div>
                    <Label htmlFor="healthEndpoint" className="font-mono text-xs">
                      Health Endpoint
                    </Label>
                    <Input
                      id="healthEndpoint"
                      value={formData.healthEndpoint}
                      onChange={(e) => setFormData({ ...formData, healthEndpoint: e.target.value })}
                      placeholder="/health"
                      className="font-mono"
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button type="submit" className="bg-success">
                    Save Server
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setIsAdding(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Server List */}
      <div className="space-y-3">
        {servers.map((server) => {
          const isTesting = testingId === server.id
          const testResult = testResults[server.id]

          return (
            <motion.div
              key={server.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="p-4 glass hover:neon-border transition-all">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div
                      className={cn(
                        'w-10 h-10 rounded-lg flex items-center justify-center',
                        server.status === 'CONNECTED' && 'bg-success/20 neon-border-gold',
                        server.status === 'ERROR' && 'bg-error/20',
                        server.status === 'PENDING' && 'bg-warning/20'
                      )}
                    >
                      <Server className="w-5 h-5" />
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-mono font-semibold">{server.name}</h3>
                        <div
                          className={cn(
                            'px-2 py-0.5 rounded-full text-xs font-mono flex items-center gap-1',
                            server.status === 'CONNECTED' && 'bg-success/20 text-success status-online',
                            server.status === 'ERROR' && 'bg-error/20 text-error status-error',
                            server.status === 'PENDING' && 'bg-warning/20 text-warning'
                          )}
                        >
                          {server.status === 'CONNECTED' && <Check className="w-3 h-3" />}
                          {server.status === 'ERROR' && <X className="w-3 h-3" />}
                          {server.status === 'PENDING' && <Loader2 className="w-3 h-3 animate-spin" />}
                          {server.status}
                        </div>
                      </div>

                      <p className="text-sm font-mono text-muted-foreground mb-2">{server.baseUrl}</p>

                      <div className="flex flex-wrap gap-2">
                        <div className="text-xs font-mono text-muted-foreground">
                          <span className="font-semibold">Scopes:</span>{' '}
                          {server.scopes.map((s) => (
                            <span key={s} className="inline-block px-1.5 py-0.5 rounded bg-accent/50 mx-0.5">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>

                      {testResult && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={cn(
                            'mt-2 text-xs font-mono flex items-center gap-2 px-2 py-1 rounded',
                            testResult.success ? 'text-success bg-success/10' : 'text-error bg-error/10'
                          )}
                        >
                          {testResult.success ? (
                            <Check className="w-3 h-3" />
                          ) : (
                            <AlertCircle className="w-3 h-3" />
                          )}
                          {testResult.message}
                        </motion.div>
                      )}
                    </div>
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleTest(server.id)}
                    disabled={isTesting}
                    className="ml-4"
                  >
                    {isTesting ? (
                      <>
                        <Loader2 className="w-3 h-3 mr-2 animate-spin" />
                        Testing...
                      </>
                    ) : (
                      <>
                        <Zap className="w-3 h-3 mr-2" />
                        Test
                      </>
                    )}
                  </Button>
                </div>
              </Card>
            </motion.div>
          )
        })}
      </div>

      {servers.length === 0 && (
        <Card className="p-12 glass text-center">
          <Server className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <p className="font-mono text-muted-foreground">No MCP servers configured</p>
          <Button onClick={() => setIsAdding(true)} className="mt-4" variant="outline">
            Add Your First Server
          </Button>
        </Card>
      )}
    </div>
  )
}
