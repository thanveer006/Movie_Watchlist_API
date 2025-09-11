import express from "express";
import session from "express-session";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let users = [];
let userId = 1;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  session({
    secret: process.env.SESSION_SECRET || "defaultsecret",
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, secure: false },
  })
);

// Serve static files
app.use(express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "uploads"));
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  },
});

function fileFilter(req, file, cb) {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only images allowed!"), false);
  }
}

const upload = multer({ storage, fileFilter });

// Auth middleware
function authMiddleware(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Unauthorized. Please login." });
  }
  next();
}

// Routes
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "register.html"));
});

// Register
app.post("/register", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: "Username and password required" });
  }

  if (users.find((u) => u.username === username)) {
    return res.status(400).json({ error: "Username already taken" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  let newUser = {
    id: userId++,
    username,
    password: hashedPassword,
    movies: [],
  };

  users.push(newUser);
  res.status(201).json({ message: "User registered successfully" });
});

// Login
app.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const user = users.find((u) => u.username === username);
  if (!user) return res.status(401).json({ error: "Invalid credentials" });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ error: "Invalid credentials" });

  req.session.userId = user.id;
  res.json({ message: "Login successful" });
});

// Current user
app.get("/me", (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Not logged in" });
  }
  const user = users.find((u) => u.id === req.session.userId);
  res.json({ id: user.id, username: user.username });
});

// Logout
app.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ message: "Logged out" });
  });
});

// Movies
app.get("/movies", authMiddleware, (req, res) => {
  const user = users.find((u) => u.id === req.session.userId);
  res.json(user.movies);
});

// Add movie
app.post("/movies", authMiddleware, upload.single("poster"), (req, res) => {
  const { movietitle, language } = req.body;
  if (!movietitle || !language) {
    return res.status(400).json({ error: "Movie title and language required" });
  }

  const user = users.find((u) => u.id === req.session.userId);

  const newMovie = {
    id: Date.now(),
    movietitle,
    language,
    watched: false,
    poster: req.file ? `/uploads/${req.file.filename}` : null,
  };

  user.movies.push(newMovie);
  res.status(201).json({ message: "Movie added", movie: newMovie });
});

// Toggle watched
app.patch("/movies/:id/toggle", authMiddleware, (req, res) => {
  const user = users.find((u) => u.id === req.session.userId);
  const movie = user.movies.find((m) => m.id === parseInt(req.params.id));

  if (!movie) {
    return res.status(404).json({ error: "Movie not found" });
  }

  movie.watched = !movie.watched;
  res.json({ message: "Toggled watched status", movie });
});

// Delete movie
app.delete("/movies/:id", authMiddleware, (req, res) => {
  const user = users.find((u) => u.id === req.session.userId);
  const index = user.movies.findIndex((m) => m.id === parseInt(req.params.id));

  if (index === -1) {
    return res.status(404).json({ error: "Movie not found" });
  }

  user.movies.splice(index, 1);
  res.json({ message: "Movie deleted" });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
