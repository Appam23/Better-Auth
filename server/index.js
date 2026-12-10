import express from "express";
import cors from "cors";
import { fromNodeHeaders, toNodeHandler } from "better-auth/node";
import { fileURLToPath } from "node:url";

import { initializeDatabase, closeDatabase, getDatabase } from "./database.js";
import { createAuth } from "./auth.js";

const app = express();
const PORT = process.env.PORT || 3000;
const CLIENT_ORIGIN = process.env.CLIENT_URL || "http://localhost:4322";
const CLIENT_DIST = fileURLToPath(new URL("../client/dist/", import.meta.url));

// Initialize database before starting server
await initializeDatabase();
const auth = createAuth();

// CORS Middleware
app.use(
  cors({
    origin: CLIENT_ORIGIN,
    credentials: true
  })
);

app.all("/api/auth/*splat", toNodeHandler(auth));

app.use(express.json());

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "Server is running" });
});

async function requireAuth(req, res, next) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers)
    });

    if (!session) {
      return res.status(401).json({ error: "Authentication required" });
    }

    res.locals.user = session.user;
    next();
  } catch (error) {
    console.error("Error checking authentication:", error);
    res.status(500).json({ error: "Failed to verify session" });
  }
}

app.get("/api/notes", requireAuth, async (req, res) => {
  try {
    const db = getDatabase();

    const notes = await db
      .collection("notes")
      .find({ userId: res.locals.user.id })
      .sort({ createdAt: -1 })
      .toArray();

    res.json(
      notes.map(({ _id, ...note }) => ({
        ...note,
        id: _id.toString()
      }))
    );
  } catch (error) {
    console.error("Error fetching notes:", error);
    res.status(500).json({ error: "Failed to fetch notes" });
  }
});

app.post("/api/notes", requireAuth, async (req, res) => {
  try {
    const db = getDatabase();
    const { content } = req.body;

    if (typeof content !== "string" || content.trim() === "") {
      return res.status(400).json({ error: "Content is required" });
    }

    const note = {
      content: content.trim(),
      createdAt: new Date().toISOString(),
      userId: res.locals.user.id
    };

    const result = await db.collection("notes").insertOne(note);

    res.status(201).json({ ...note, id: result.insertedId.toString() });
  } catch (error) {
    console.error("Error creating note:", error);
    res.status(500).json({ error: "Failed to create note" });
  }
});

app.use(express.static(CLIENT_DIST));

const server = app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log("\nShutting down gracefully...");
  server.close(async () => {
    await closeDatabase();
    process.exit(0);
  });
});
