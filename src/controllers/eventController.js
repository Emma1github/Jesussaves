const pool = require("../config/db");

async function getAllEvents(req, res) {
  try {
    const result = await pool.query(
      "SELECT * FROM events WHERE event_date >= NOW() ORDER BY event_date ASC"
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not fetch events." });
  }
}

async function createEvent(req, res) {
  const { title, description, location, event_date, is_free } = req.body;

  if (!title || !event_date || !location) {
    return res.status(400).json({ error: "Title, location and date are required." });
  }

  try {
    const result = await pool.query(
      `INSERT INTO events (title, description, location, event_date, is_free)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [title, description || null, location, event_date, is_free || true]
    );

    res.status(201).json({ message: "Event created successfully!", event: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not create event." });
  }
}

async function updateEvent(req, res) {
  const { id } = req.params;
  const { title, description, location, event_date, is_free } = req.body;

  try {
    const result = await pool.query(
      `UPDATE events SET title=$1, description=$2, location=$3, event_date=$4, is_free=$5
       WHERE id=$6 RETURNING *`,
      [title, description, location, event_date, is_free, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Event not found." });
    }

    res.json({ message: "Event updated!", event: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not update event." });
  }
}

async function deleteEvent(req, res) {
  const { id } = req.params;

  try {
    await pool.query("DELETE FROM events WHERE id = $1", [id]);
    res.json({ message: "Event deleted successfully." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not delete event." });
  }
}

module.exports = { getAllEvents, createEvent, updateEvent, deleteEvent };