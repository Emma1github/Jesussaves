const express = require("express");
const router = express.Router();
const { submitPrayer, getAllPrayers, updatePrayerStatus } = require("../controllers/prayerController");
const { requireAuth, requireRole } = require("../middleware/auth");

router.post("/", submitPrayer);
router.get("/", requireAuth, requireRole("admin"), getAllPrayers);
router.put("/:id", requireAuth, requireRole("admin"), updatePrayerStatus);

module.exports = router;