import { WebSocketServer, WebSocket } from "ws";
import { getAllContainers, getSystemInfo } from "./dockerService.js";

let wss = null;

/**
 * Initialize WebSocket server
 */
function initWebSocketServer(server) {
  wss = new WebSocketServer({ server, path: "/ws" });

  wss.on("connection", (ws) => {
    console.log("🔌 New WebSocket client connected");

    // Send initial data
    sendContainerUpdate(ws);

    // Send periodic updates
    const interval = setInterval(() => {
      if (ws.readyState === WebSocket.OPEN) {
        sendContainerUpdate(ws);
      }
    }, 5000); // Update every 5 seconds

    ws.on("message", (message) => {
      try {
        const data = JSON.parse(message);
        handleClientMessage(ws, data);
      } catch (error) {
        console.error("WebSocket message error:", error);
      }
    });

    ws.on("close", () => {
      console.log("❌ WebSocket client disconnected");
      clearInterval(interval);
    });

    ws.on("error", (error) => {
      console.error("WebSocket error:", error);
      clearInterval(interval);
    });
  });

  console.log("🔌 WebSocket server initialized");
}

/**
 * Send container updates to client
 */
async function sendContainerUpdate(ws) {
  try {
    const containers = await getAllContainers(true);
    const systemInfo = await getSystemInfo();

    ws.send(
      JSON.stringify({
        type: "containers",
        data: containers,
        systemInfo: systemInfo,
        timestamp: new Date().toISOString(),
      })
    );
  } catch (error) {
    ws.send(
      JSON.stringify({
        type: "error",
        message: error.message,
        timestamp: new Date().toISOString(),
      })
    );
  }
}

/**
 * Handle messages from client
 */
function handleClientMessage(ws, data) {
  switch (data.type) {
    case "ping":
      ws.send(
        JSON.stringify({ type: "pong", timestamp: new Date().toISOString() })
      );
      break;
    case "requestUpdate":
      sendContainerUpdate(ws);
      break;
    default:
      console.log("Unknown message type:", data.type);
  }
}

/**
 * Broadcast message to all connected clients
 */
function broadcast(data) {
  if (!wss) return;

  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(data));
    }
  });
}

export { initWebSocketServer, broadcast };
