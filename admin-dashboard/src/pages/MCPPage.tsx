/**
 * MCPPage - MCP Server Configuration Dashboard
 * SuperAdmin interface for managing Model Context Protocol servers
 */

import { motion } from 'framer-motion'
import { Server } from 'lucide-react'
import { MCPServerConfig } from '@/components/MCPServerConfig'

export function MCPPage() {
  return (
    <div className="min-h-screen p-6 grid-background">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-secondary to-primary flex items-center justify-center neon-border">
            <Server className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-mono font-bold">MCP SERVERS</h1>
            <p className="text-sm text-muted-foreground font-mono">
              Model Context Protocol • Integration Endpoints
            </p>
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <MCPServerConfig />
      </motion.div>
    </div>
  )
}
