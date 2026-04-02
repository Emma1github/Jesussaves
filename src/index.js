const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get("/", (req, res) => {
  res.json({
    message: "Jesus Saves API is running! 🙏",
    version: "1.0.0",
  });
});

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/posts", require("./routes/posts"));
app.use("/api/prayer", require("./routes/prayer"));
app.use("/api/events", require("./routes/events"));

app.listen(PORT, () => {
  console.log(`Jesus Saves server running on http://localhost:${PORT}`);
});

module.exports = app;