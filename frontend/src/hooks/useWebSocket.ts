import { useEffect, useRef, useState, useCallback } from 'react';
import { LiveState } from '../types';

export const useWebSocket = (onMessage: (data: LiveState) => void) => {
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<number | null>(null);
  
  // Keep latest callback in a ref so connect doesn't need to rebuild when callback changes
  const onMessageRef = useRef(onMessage);
  
  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  const connect = useCallback(() => {
    const host = window.location.hostname;
    const wsUrl = `ws://${host}:8000/ws`;

    console.log(`Connecting to WebSocket: ${wsUrl}`);
    const socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      console.log('WebSocket connected.');
      setIsConnected(true);
      if (reconnectTimeoutRef.current) {
        window.clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
    };

    socket.onmessage = (event) => {
      try {
        const data: LiveState = JSON.parse(event.data);
        // Call the current ref value
        onMessageRef.current(data);
      } catch (err) {
        console.error('Error parsing WebSocket message:', err);
      }
    };

    socket.onclose = (event) => {
      console.log(`WebSocket closed: Code ${event.code}. Attempting reconnect...`);
      setIsConnected(false);
      socketRef.current = null;
      
      // Retry connection in 3 seconds
      reconnectTimeoutRef.current = window.setTimeout(() => {
        connect();
      }, 3000);
    };

    socket.onerror = (err) => {
      console.error('WebSocket error encountered:', err);
      socket.close();
    };

    socketRef.current = socket;
  }, []); // Empty dependencies list - connect is now stable

  useEffect(() => {
    connect();

    return () => {
      if (socketRef.current) {
        socketRef.current.close();
      }
      if (reconnectTimeoutRef.current) {
        window.clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [connect]);

  return { isConnected };
};
