const express = require("express");
const cors = require("cors");
const path = require("path");
const { summarize } = require("./summarizer");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "2mb" }));

// Serve the frontend from the same server (so just open http://localhost:3000)
app.use(express.static(path.join(__dirname, "..", "Frontend")));

// POST /summarize  { text: "...", length: "short" | "medium" | "long" }
app.post("/summarize", (req, res) => {
  const { text, length } = req.body || {};

  if (typeof text !== "string" || text.trim().length === 0) {
    return res.status(400).json({ error: "Please provide some text to summarize." });
  }
  if (text.trim().split(/\s+/).length < 30) {
    return res.status(400).json({ error: "Text is too short. Please enter at least 30 words." });
  }

  const result = summarize(text, length);
  res.json(result);
});

app.listen(PORT, () => {
  console.log(`Text Summarizer running at http://localhost:${PORT}`);
});
