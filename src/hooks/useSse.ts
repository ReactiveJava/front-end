import { useEffect, useRef } from 'react';

export const useSse = <T,>(
  url: string | null,
  onEvent: (data: T) => void,
  eventTypes: string[] = [],
  reconnectDelayMs = 3000
) => {
  const onEventRef = useRef(onEvent);

  useEffect(() => {
    onEventRef.current = onEvent;
  }, [onEvent]);

  useEffect(() => {
    if (!url) {
      return undefined;
    }
    let source: EventSource | null = null;
    let closed = false;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let lastConnectAt = 0;

    const handler = (event: MessageEvent<string>) => {
      if (!event.data) {
        return;
      }
      try {
        onEventRef.current(JSON.parse(event.data) as T);
      } catch {
        // ignore malformed events
      }
    };

    const scheduleReconnect = () => {
      if (closed || reconnectTimer) {
        return;
      }
      const now = Date.now();
      const wait = Math.max(0, reconnectDelayMs - (now - lastConnectAt));
      reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        connect();
      }, wait);
    };

    const connect = () => {
      if (closed) {
        return;
      }
      if (source) {
        return;
      }
      const now = Date.now();
      const wait = Math.max(0, reconnectDelayMs - (now - lastConnectAt));
      if (wait > 0) {
        scheduleReconnect();
        return;
      }
      lastConnectAt = Date.now();
      source = new EventSource(url);
      source.onopen = () => {
        if (reconnectTimer) {
          clearTimeout(reconnectTimer);
          reconnectTimer = null;
        }
      };
      source.onmessage = handler;
      eventTypes.forEach((type) => source?.addEventListener(type, handler));
      source.onerror = () => {
        if (source) {
          source.close();
          source = null;
        }
        scheduleReconnect();
      };
    };

    connect();

    return () => {
      closed = true;
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
      }
      if (source) {
        source.close();
      }
    };
  }, [url, eventTypes.join(','), reconnectDelayMs]);
};
