const express = require("express");
const router = express.Router();
const { getAllEvents, createEvent, updateEvent, deleteEvent } = require("../controllers/eventController");
const { requireAuth, requireRole } = require("../middleware/auth");

router.get("/", getAllEvents);
router.post("/", requireAuth, requireRole("admin"), createEvent);
router.put("/:id", requireAuth, requireRole("admin"), updateEvent);
router.delete("/:id", requireAuth, requireRole("admin"), deleteEvent);

module.exports = router;