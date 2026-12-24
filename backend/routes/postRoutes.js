const express = require("express");

const router = express.Router();

const { createPost, getAllPosts, getPostById, toggleLike, addComment, deletePost } = require("../controllers/postController");

const protect = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// Create post
router.post("/", protect, upload.single("image"), createPost);
router.get("/", protect, getAllPosts);
router.get("/:id", protect, getPostById);
router.delete("/:id", protect, deletePost);
router.post("/:id/like", protect, toggleLike);
router.post("/:id/comments", protect, addComment);

module.exports = router;