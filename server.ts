import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("ecovision.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    department TEXT,
    team TEXT
  );

  CREATE TABLE IF NOT EXISTS carbon_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    date TEXT,
    total_carbon REAL,
    transport_data TEXT,
    food_data TEXT,
    electricity REAL,
    lpg REAL,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS leaderboard (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    score REAL,
    badge TEXT,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- API Routes ---

  // Auth
  app.post("/api/auth/signup", (req, res) => {
    const { username, password, department, team } = req.body;
    try {
      const stmt = db.prepare("INSERT INTO users (username, password, department, team) VALUES (?, ?, ?, ?)");
      const result = stmt.run(username, password, department, team);
      res.json({ success: true, userId: result.lastInsertRowid });
    } catch (error) {
      res.status(400).json({ error: "Username already exists" });
    }
  });

  app.post("/api/auth/login", (req, res) => {
    const { username, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE username = ? AND password = ?").get(username, password) as any;
    if (user) {
      res.json({ success: true, user: { id: user.id, username: user.username, department: user.department, team: user.team } });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  // Carbon Records
  app.post("/api/carbon/record", (req, res) => {
    const { userId, date, totalCarbon, transportData, foodData, electricity, lpg } = req.body;
    const stmt = db.prepare(`
      INSERT INTO carbon_records (user_id, date, total_carbon, transport_data, food_data, electricity, lpg)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(userId, date, totalCarbon, JSON.stringify(transportData), JSON.stringify(foodData), electricity, lpg);

    // Update leaderboard
    const avgScore = db.prepare("SELECT AVG(total_carbon) as avg FROM carbon_records WHERE user_id = ?").get(userId) as any;
    const score = avgScore.avg;
    let badge = "Eco Beginner";
    if (score < 10) badge = "Eco Hero";
    else if (score < 25) badge = "Eco Intermediate";

    const existing = db.prepare("SELECT id FROM leaderboard WHERE user_id = ?").get(userId) as any;
    if (existing) {
      db.prepare("UPDATE leaderboard SET score = ?, badge = ? WHERE user_id = ?").run(score, badge, userId);
    } else {
      db.prepare("INSERT INTO leaderboard (user_id, score, badge) VALUES (?, ?, ?)").run(userId, score, badge);
    }

    res.json({ success: true });
  });

  app.get("/api/carbon/history/:userId", (req, res) => {
    const records = db.prepare("SELECT * FROM carbon_records WHERE user_id = ? ORDER BY date ASC").all(req.params.userId);
    res.json(records);
  });

  // Leaderboard
  app.get("/api/leaderboard", (req, res) => {
    const { filter, value } = req.query;
    let query = `
      SELECT l.*, u.username, u.department, u.team 
      FROM leaderboard l 
      JOIN users u ON l.user_id = u.id
    `;
    
    if (filter === "department") {
      query += " WHERE u.department = ?";
    } else if (filter === "team") {
      query += " WHERE u.team = ?";
    }
    
    query += " ORDER BY l.score ASC LIMIT 10";
    
    const results = filter ? db.prepare(query).all(value) : db.prepare(query).all();
    res.json(results);
  });

  // --- Vite Middleware ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
