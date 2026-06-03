'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

export interface PriceUpdate {
  symbol: string;
  price: number;
}

interface WSConfig {
  url: string;
  onOpen?: (ws: WebSocket) => void;
  parseMessage: (text: string) => PriceUpdate[] | null;
  pingMessage?: string;
  pingIntervalMs?: number;
}

export function useWebSocket(config: WSConfig) {
  const [prices, setPrices] = useState<Record<string, number | null>>({});
  const [connected, setConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const configRef = useRef(config);
  configRef.current = config;

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const ws = new WebSocket(configRef.current.url);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      configRef.current.onOpen?.(ws);
      const { pingMessage, pingIntervalMs } = configRef.current;
      if (pingMessage && pingIntervalMs) {
        pingRef.current = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) ws.send(pingMessage);
        }, pingIntervalMs);
      }
    };

    ws.onmessage = async (event) => {
      const text = event.data instanceof Blob
        ? await (event.data as Blob).text()
        : String(event.data);
      const updates = configRef.current.parseMessage(text);
      if (updates?.length) {
        setPrices(prev => {
          const next = { ...prev };
          for (const { symbol, price } of updates) next[symbol] = price;
          return next;
        });
      }
    };

    ws.onclose = () => {
      setConnected(false);
      if (pingRef.current) clearInterval(pingRef.current);
      timerRef.current = setTimeout(connect, 3000);
    };

    ws.onerror = () => ws.close();
  }, []);

  useEffect(() => {
    connect();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (pingRef.current) clearInterval(pingRef.current);
      wsRef.current?.close();
    };
  }, [connect]);

  return { prices, connected };
}
