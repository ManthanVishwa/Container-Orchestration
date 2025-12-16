import { useState, useEffect } from "react";
import wsService from "../services/websocket";

export function useWebSocket() {
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    wsService.connect();

    const unsubscribe = wsService.subscribe("connected", (data) => {
      setConnected(data.connected);
    });

    return () => {
      unsubscribe();
      wsService.disconnect();
    };
  }, []);

  return { connected, wsService };
}
