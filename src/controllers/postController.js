const pool = require("../config/db");

function createSlug(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 80);
}

async function getAllPosts(req, res) {
  try {
    const { category, season, status } = req.query;
    let query = `
      SELECT p.*, u.name as author_name
      FROM posts p
      LEFT JOIN users u ON p.author_id = u.id
      WHERE 1=1
    `;
    const params = [];
    let count = 1;

    if (category) {
      query += ` AND p.category = $${count++}`;
      params.push(category);
    }

    if (season) {
      query += ` AND p.season = $${count++}`;
      params.push(season);
    }

    const postStatus = status || "published";
    query += ` AND p.status = $${count++}`;
    params.push(postStatus);

    query += " ORDER BY p.created_at DESC";

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not fetch posts." });
  }
}

async function getPostBySlug(req, res) {
  try {
    const { slug } = req.params;
    const result = await pool.query(
      `SELECT p.*, u.name as author_name
       FROM posts p
       LEFT JOIN users u ON p.author_id = u.id
       WHERE p.slug = $1`,
      [slug]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Post not found." });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not fetch post." });
  }
}

async function createPost(req, res) {
  const { title, content, excerpt, category, season, image_url, status } = req.body;

  if (!title || !content) {
    return res.status(400).json({ error: "Title and content are required." });
  }

  try {
    let slug = createSlug(title);

    // Make slug unique
    const existing = await pool.query("SELECT id FROM posts WHERE slug = $1", [slug]);
    if (existing.rows.length > 0) {
      slug = `${slug}-${Date.now().toString(36)}`;
    }

    const result = await pool.query(
      `INSERT INTO posts (title, slug, content, excerpt, category, season, image_url, author_id, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [title, slug, content, excerpt || null, category || null, season || null, image_url || null, req.user.id, status || "draft"]
    );

    res.status(201).json({ message: "Post created successfully!", post: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not create post." });
  }
}

async function updatePost(req, res) {
  const { id } = req.params;
  const { title, content, excerpt, category, season, image_url, status } = req.body;

  try {
    const existing = await pool.query("SELECT * FROM posts WHERE id = $1", [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: "Post not found." });
    }

    if (existing.rows[0].author_id !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ error: "You can only edit your own posts." });
    }

    const result = await pool.query(
      `UPDATE posts SET title=$1, content=$2, excerpt=$3, category=$4,
       season=$5, image_url=$6, status=$7, updated_at=NOW()
       WHERE id=$8 RETURNING *`,
      [title, content, excerpt, category, season, image_url, status, id]
    );

    res.json({ message: "Post updated successfully!", post: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not update post." });
  }
}

async function deletePost(req, res) {
  const { id } = req.params;

  try {
    const existing = await pool.query("SELECT * FROM posts WHERE id = $1", [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: "Post not found." });
    }

    if (existing.rows[0].author_id !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ error: "You can only delete your own posts." });
    }

    await pool.query("DELETE FROM posts WHERE id = $1", [id]);
    res.json({ message: "Post deleted successfully." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not delete post." });
  }
}

module.exports = { getAllPosts, getPostBySlug, createPost, updatePost, deletePost };