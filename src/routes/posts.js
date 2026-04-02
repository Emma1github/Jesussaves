const express = require("express");
const router = express.Router();
const {
  getAllPosts,
  getPostBySlug,
  createPost,
  updatePost,
  deletePost,
} = require("../controllers/postController");
const { requireAuth, requireRole } = require("../middleware/auth");

router.get("/", getAllPosts);
router.get("/:slug", getPostBySlug);
router.post("/", requireAuth, requireRole("writer", "admin"), createPost);
router.put("/:id", requireAuth, requireRole("writer", "admin"), updatePost);
router.delete("/:id", requireAuth, requireRole("writer", "admin"), deletePost);

module.exports = router;