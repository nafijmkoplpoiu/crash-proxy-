const express = require("express");
const WebSocket = require("ws");

const app = express();
const PORT = process.env.PORT || 10000;

// WebSocket URL (আপনার access_token সহ)
const WS_URL = "wss://5y7xvr1pm3q.com/games-frame/sockets/crash?whence=22&fcountry=19&ref=1&gr=1357&appGuid=games-web-app-unknown&lng=en_GB&access_token=eyJhbGciOiJFUzI1NiIsImtpZCI6IjEiLCJ0eXAiOiJKV1QifQ.eyJzdWIiOiI1MC8xMzM4MzcyNjkxIiwicGlkIjoiMSIsImp0aSI6IjAvMzlhMzYxYzllZTgxYTc3ODYwNzM0ZjUxZGQ0NTYwZGRlZTRiYzhhMzBlNzczMjhhNmU1ODZiMDI1NTJhMGIwNyIsImFwcCI6IjgzZmQ0NjQ4M2QzNTNmOWZfMiIsInhwaiI6IjAiLCJ4Z3IiOiIxMzU3IiwibmJmIjoxNzU2MTgzMDg5LCJleHAiOjE3NTYxODQyODksImlhdCI6MTc1NjE4MzA4OX0.nTlXgpJQ9ZtazccA7sYI9id00X_upfmeH9AISFqOycMSaAYlm0-NfiPvBzHhBX4Jgpv_tia30hUb5upeiP7M-A";

let latestCrashPoint = null;

// WebSocket কানেকশন
function connectWS() {
  const ws = new WebSocket(WS_URL);

  ws.on("open", () => {
    console.log("✅ WebSocket connected to crash server");
  });

  ws.on("message", (data) => {
    const msg = data.toString();

    // JSON না হলে বাদ দিন
    if (!msg.startsWith("{") && !msg.startsWith("[")) {
      // console.log("Ignored non-JSON message:", msg);
      return;
    }

    try {
      const json = JSON.parse(msg);

      // Crash Point ফিল্টার
      if (json?.type === "crash" && json?.data?.crashPoint) {
        latestCrashPoint = json.data.crashPoint;
        console.log("🎯 Crash Point:", latestCrashPoint);
      }
    } catch (err) {
      console.error("Parse error:", err.message, "Raw:", msg);
    }
  });

  ws.on("close", () => {
    console.log("⚠️ WebSocket closed. Reconnecting...");
    setTimeout(connectWS, 5000);
  });

  ws.on("error", (err) => {
    console.error("❌ WebSocket error:", err);
    ws.close();
  });
}
connectWS();

// Root route
app.get("/", (req, res) => {
  res.send("✅ Proxy is running 🚀 Use /signal to get crash point");
});

// Signal route
app.get("/signal", (req, res) => {
  if (latestCrashPoint) {
    res.send(latestCrashPoint.toString()); // যেমন: 2.14
  } else {
    res.send("No crash point yet");
  }
});

app.listen(PORT, () => {
  console.log(`Proxy running on port ${PORT}`);
});