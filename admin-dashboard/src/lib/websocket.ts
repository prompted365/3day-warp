/**
 * WebSocket client with auto-reconnect, heartbeat, and channel subscriptions
 * Designed for real-time orchestrator events and agent reasoning streams
 */

import type { StreamEvent, StreamEventType } from '@/types/domain'

type EventHandler<T = unknown> = (event: StreamEvent<T>) => void
type ConnectionHandler = () => void
type ErrorHandler = (error: Error) => void

interface WebSocketClientOptions {
  url: string
  authToken?: string
  reconnectDelay?: number
  maxReconnectAttempts?: number
  heartbeatInterval?: number
}

export class WebSocketClient {
  private ws: WebSocket | null = null
  private url: string
  private authToken?: string
  private reconnectDelay: number
  private maxReconnectAttempts: number
  private heartbeatInterval: number
  private reconnectAttempts = 0
  private heartbeatTimer?: number
  private reconnectTimer?: number
  private isIntentionallyClosed = false

  // Event handlers
  private eventHandlers = new Map<StreamEventType, Set<EventHandler>>()
  private connectHandlers = new Set<ConnectionHandler>()
  private disconnectHandlers = new Set<ConnectionHandler>()
  private errorHandlers = new Set<ErrorHandler>()

  // Channel subscriptions
  private subscribedChannels = new Set<string>()

  // Stream buffer for persistence
  private streamBuffer: StreamEvent[] = []
  private readonly maxBufferSize = 500

  constructor(options: WebSocketClientOptions) {
    this.url = options.url
    this.authToken = options.authToken
    this.reconnectDelay = options.reconnectDelay ?? 1000
    this.maxReconnectAttempts = options.maxReconnectAttempts ?? 10
    this.heartbeatInterval = options.heartbeatInterval ?? 30000
  }

  /**
   * Connect to WebSocket server
   */
  connect(): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      console.warn('[WebSocket] Already connected')
      return
    }

    this.isIntentionallyClosed = false

    try {
      // Append auth token to URL if provided
      const url = this.authToken
        ? `${this.url}?token=${encodeURIComponent(this.authToken)}`
        : this.url

      this.ws = new WebSocket(url)

      this.ws.onopen = () => {
        console.log('[WebSocket] Connected')
        this.reconnectAttempts = 0
        this.startHeartbeat()

        // Re-subscribe to channels
        for (const channel of this.subscribedChannels) {
          this.sendSubscribe(channel)
        }

        this.connectHandlers.forEach((handler) => handler())
      }

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)

          // Handle different message types
          if (data.type === 'pong') {
            // Heartbeat response
            return
          }

          if (data.type === 'subscribed') {
            console.log(`[WebSocket] Subscribed to channel: ${data.channel}`)
            return
          }

          // Stream event
          const streamEvent = this.parseStreamEvent(data)
          if (streamEvent) {
            this.handleStreamEvent(streamEvent)
          }
        } catch (error) {
          console.error('[WebSocket] Failed to parse message:', error)
        }
      }

      this.ws.onerror = (event) => {
        console.error('[WebSocket] Error:', event)
        const error = new Error('WebSocket connection error')
        this.errorHandlers.forEach((handler) => handler(error))
      }

      this.ws.onclose = () => {
        console.log('[WebSocket] Disconnected')
        this.stopHeartbeat()
        this.disconnectHandlers.forEach((handler) => handler())

        if (!this.isIntentionallyClosed) {
          this.scheduleReconnect()
        }
      }
    } catch (error) {
      console.error('[WebSocket] Connection failed:', error)
      if (error instanceof Error) {
        this.errorHandlers.forEach((handler) => handler(error))
      }
      this.scheduleReconnect()
    }
  }

  /**
   * Disconnect from WebSocket server
   */
  disconnect(): void {
    this.isIntentionallyClosed = true
    this.stopHeartbeat()
    this.clearReconnectTimer()

    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
  }

  /**
   * Subscribe to event type
   */
  on<T = unknown>(eventType: StreamEventType, handler: EventHandler<T>): () => void {
    if (!this.eventHandlers.has(eventType)) {
      this.eventHandlers.set(eventType, new Set())
    }

    const handlers = this.eventHandlers.get(eventType)!
    handlers.add(handler as EventHandler)

    // Return unsubscribe function
    return () => {
      handlers.delete(handler as EventHandler)
      if (handlers.size === 0) {
        this.eventHandlers.delete(eventType)
      }
    }
  }

  /**
   * Subscribe to connection events
   */
  onConnect(handler: ConnectionHandler): () => void {
    this.connectHandlers.add(handler)
    return () => this.connectHandlers.delete(handler)
  }

  onDisconnect(handler: ConnectionHandler): () => void {
    this.disconnectHandlers.add(handler)
    return () => this.disconnectHandlers.delete(handler)
  }

  onError(handler: ErrorHandler): () => void {
    this.errorHandlers.add(handler)
    return () => this.errorHandlers.delete(handler)
  }

  /**
   * Subscribe to a channel
   */
  subscribe(channel: string): void {
    this.subscribedChannels.add(channel)

    if (this.ws?.readyState === WebSocket.OPEN) {
      this.sendSubscribe(channel)
    }
  }

  /**
   * Unsubscribe from a channel
   */
  unsubscribe(channel: string): void {
    this.subscribedChannels.delete(channel)

    if (this.ws?.readyState === WebSocket.OPEN) {
      this.send({
        type: 'unsubscribe',
        channel,
      })
    }
  }

  /**
   * Get buffered events
   */
  getBufferedEvents(): StreamEvent[] {
    return [...this.streamBuffer]
  }

  /**
   * Clear event buffer
   */
  clearBuffer(): void {
    this.streamBuffer = []
  }

  /**
   * Check connection status
   */
  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN
  }

  // ============================================================================
  // Private methods
  // ============================================================================

  private sendSubscribe(channel: string): void {
    this.send({
      type: 'subscribe',
      channel,
    })
  }

  private send(data: unknown): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data))
    }
  }

  private parseStreamEvent(data: unknown): StreamEvent | null {
    if (typeof data !== 'object' || data === null) {
      return null
    }

    const event = data as Record<string, unknown>

    if (!event.type || !event.channel) {
      return null
    }

    return {
      type: event.type as StreamEventType,
      channel: event.channel as string,
      agencyId: event.agencyId as string | undefined,
      timestamp: new Date(event.timestamp as string),
      data: event.data,
    }
  }

  private handleStreamEvent(event: StreamEvent): void {
    // Add to buffer
    this.streamBuffer.push(event)
    if (this.streamBuffer.length > this.maxBufferSize) {
      this.streamBuffer.shift() // Remove oldest
    }

    // Dispatch to handlers
    const handlers = this.eventHandlers.get(event.type)
    if (handlers) {
      handlers.forEach((handler) => {
        try {
          handler(event)
        } catch (error) {
          console.error('[WebSocket] Handler error:', error)
        }
      })
    }
  }

  private startHeartbeat(): void {
    this.stopHeartbeat()

    this.heartbeatTimer = window.setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.send({ type: 'ping' })
      }
    }, this.heartbeatInterval)
  }

  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      window.clearInterval(this.heartbeatTimer)
      this.heartbeatTimer = undefined
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('[WebSocket] Max reconnect attempts reached')
      const error = new Error('Max reconnect attempts reached')
      this.errorHandlers.forEach((handler) => handler(error))
      return
    }

    this.clearReconnectTimer()

    // Exponential backoff with jitter
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts)
    const jitter = Math.random() * 1000
    const totalDelay = Math.min(delay + jitter, 30000) // Max 30s

    console.log(`[WebSocket] Reconnecting in ${Math.round(totalDelay)}ms (attempt ${this.reconnectAttempts + 1})`)

    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectAttempts++
      this.connect()
    }, totalDelay)
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer) {
      window.clearTimeout(this.reconnectTimer)
      this.reconnectTimer = undefined
    }
  }
}

// ============================================================================
// Singleton instance
// ============================================================================

let instance: WebSocketClient | null = null

export function getWebSocketClient(): WebSocketClient {
  if (!instance) {
    const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:3000/ws/events'
    const authToken = localStorage.getItem('auth_token') || undefined

    instance = new WebSocketClient({
      url: wsUrl,
      authToken,
      reconnectDelay: 1000,
      maxReconnectAttempts: 10,
      heartbeatInterval: 30000,
    })
  }

  return instance
}

export function connectWebSocket(): void {
  const client = getWebSocketClient()
  client.connect()
}

export function disconnectWebSocket(): void {
  if (instance) {
    instance.disconnect()
    instance = null
  }
}
