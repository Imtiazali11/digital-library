import express from "express";
import { createServer as createViteServer } from "vite";
import fs from "fs-extra";
import path from "path";
import cors from "cors";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

async function ensureDb() {
  await fs.ensureDir(DATA_DIR);
  if (!(await fs.pathExists(DB_FILE))) {
    await fs.writeJson(DB_FILE, { users: {} });
  }
}

async function getDb() {
  return await fs.readJson(DB_FILE);
}

async function saveDb(data: any) {
  await fs.writeJson(DB_FILE, data, { spaces: 2 });
}

async function startServer() {
  await ensureDb();
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json({ limit: '50mb' }));

  // API Routes
  app.post("/api/auth/login", async (req, res) => {
    const { username, password } = req.body;
    const db = await getDb();
    
    if (db.users[username]) {
      if (db.users[username].password && db.users[username].password !== password) {
        return res.status(401).json({ error: "Invalid password" });
      }
    } else {
      db.users[username] = { username, password, library: [], collections: [] };
      await saveDb(db);
    }

    res.json(db.users[username]);
  });

  app.post("/api/user/update", async (req, res) => {
    const { username, updates } = req.body;
    const db = await getDb();
    if (db.users[username]) {
      db.users[username] = { ...db.users[username], ...updates };
      await saveDb(db);
      res.json(db.users[username]);
    } else {
      res.status(404).json({ error: "User not found" });
    }
  });

  app.post("/api/user/delete", async (req, res) => {
    const { username } = req.body;
    const db = await getDb();
    if (db.users[username]) {
      delete db.users[username];
      await saveDb(db);
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "User not found" });
    }
  });

  app.post("/api/library/update", async (req, res) => {
    const { username, library, collections } = req.body;
    const db = await getDb();
    if (db.users[username]) {
      db.users[username].library = library;
      db.users[username].collections = collections;
      await saveDb(db);
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "User not found" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
