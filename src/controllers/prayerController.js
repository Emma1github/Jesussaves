const pool = require("../config/db");

async function submitPrayer(req, res) {
  const { name, email, prayer, anonymous } = req.body;

  if (!prayer) {
    return res.status(400).json({ error: "Prayer request cannot be empty." });
  }

  try {
    const result = await pool.query(
      `INSERT INTO prayer_requests (name, email, prayer, anonymous)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [
        anonymous ? "Anonymous" : name || "Anonymous",
        anonymous ? null : email || null,
        prayer,
        anonymous || false,
      ]
    );

    res.status(201).json({
      message: "Your prayer request has been received. We will pray for you! 🙏",
      id: result.rows[0].id,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not submit prayer request." });
  }
}

async function getAllPrayers(req, res) {
  try {
    const result = await pool.query(
      "SELECT * FROM prayer_requests ORDER BY created_at DESC"
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not fetch prayer requests." });
  }
}

async function updatePrayerStatus(req, res) {
  const { id } = req.params;
  const { status } = req.body;

  try {
    const result = await pool.query(
      "UPDATE prayer_requests SET status=$1 WHERE id=$2 RETURNING *",
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Prayer request not found." });
    }

    res.json({ message: "Prayer status updated.", prayer: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not update prayer status." });
  }
}

module.exports = { submitPrayer, getAllPrayers, updatePrayerStatus };