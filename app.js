const express = require("express");
const path = require("path");
const Database = require("better-sqlite3");
const app = express();
const db = new Database("board.db");

db.exec(`
CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`);

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// 글 목록
app.get("/api/posts", (req, res) => {
  const posts = db.prepare("SELECT * FROM posts ORDER BY id DESC").all();
  res.json(posts);
});

// 글 작성
app.post("/api/posts", (req, res) => {
  const { title, body } = req.body;
  const info = db.prepare("INSERT INTO posts (title, body) VALUES (?, ?)").run(title, body);
  const post = db.prepare("SELECT * FROM posts WHERE id=?").get(info.lastInsertRowid);
  res.json(post);
});

// 글 수정
app.put("/api/posts/:id", (req, res) => {
  const { title, body } = req.body;
  db.prepare("UPDATE posts SET title=?, body=? WHERE id=?").run(title, body, req.params.id);
  const post = db.prepare("SELECT * FROM posts WHERE id=?").get(req.params.id);
  res.json(post);
});

// 글 삭제
app.delete("/api/posts/:id", (req, res) => {
  db.prepare("DELETE FROM posts WHERE id=?").run(req.params.id);
  res.json({ success: true });
});

app.listen(3000, () => console.log("서버 실행 → http://localhost:3000"));