import { useEffect, useState } from 'react'
import { io, type Socket } from 'socket.io-client'

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3856'

/** Live connection for chat. Reconnects by itself and sends messages written meanwhile. */
export const useSocket = () => {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('abhyasi-token')
    if (!token) return

    const connection = io(SOCKET_URL, {
      auth: { token: `Bearer ${token}` },
      // Polling is the fallback for networks that block websockets
      transports: ['websocket', 'polling'],
      forceNew: true,
    })
    connection.on('connect', () => setIsConnected(true))
    connection.on('disconnect', (reason) => {
      setIsConnected(false)
      // The client does not reconnect by itself when the server closed the connection
      if (reason === 'io server disconnect') connection.connect()
    })
    connection.on('connect_error', (error) => {
      console.error('Chat connection failed:', error.message)
      setIsConnected(false)
    })
    setSocket(connection)

    return () => {
      connection.disconnect()
    }
  }, [])

  return { socket, isConnected }
}
