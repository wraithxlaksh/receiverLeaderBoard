import { WebSocketServer } from "ws";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const WS_PORT = 8080;

// Create WebSocket server
const wss = new WebSocketServer({ port: WS_PORT });

let leaderboardData = [];
const clients = new Set();

wss.on("connection", (ws) => {
  console.log("✅ New client connected");
  clients.add(ws);

  // Send current leaderboard to new client
  if (leaderboardData.length > 0) {
    ws.send(JSON.stringify({
      type: "init",
      payload: leaderboardData
    }));
  }

  ws.on("message", (message) => {
    try {
      const data = JSON.parse(message.toString());
      
      if (data.type === "update") {
        leaderboardData = data.payload;
        console.log("📥 Received update:", leaderboardData);

        // Broadcast to all connected clients
        clients.forEach((client) => {
          if (client.readyState === 1) { // OPEN
            client.send(JSON.stringify({
              type: "update",
              payload: leaderboardData
            }));
          }
        });
      }
    } catch (error) {
      console.error("Error parsing message:", error);
    }
  });

  ws.on("close", () => {
    console.log("❌ Client disconnected");
    clients.delete(ws);
  });

  ws.on("error", (error) => {
    console.error("WebSocket error:", error);
    clients.delete(ws);
  });
});

// Serve display page
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "display", "index.html"));
});

app.listen(PORT, () => {
  console.log(`📺 Display server running on http://localhost:${PORT}`);
  console.log(`🔌 WebSocket server running on ws://localhost:${WS_PORT}`);
});