const express = require("express");
const errorHandler = require("./middleware/errorMiddleware");
const cors = require("cors");

const app = express();

app.use(
  cors({
    origin: ["http://localhost:5173", process.env.FRONTEND_URL],
    credentials: true,
  }),
);

// Middlewares
app.use(express.json());

const cookieParser = require("cookie-parser");
app.use(cookieParser());

// Routes
const authRoutes = require("./routes/authRoutes");

app.use("/api/auth", authRoutes);

// Test route
app.get("/", (req, res) => {
  res.send("Welcome to OwnSphere API!");
});

//Post Route
const postRoutes = require("./routes/postRoutes");

app.use("/api/posts", postRoutes);

app.use(errorHandler);
module.exports = app;
