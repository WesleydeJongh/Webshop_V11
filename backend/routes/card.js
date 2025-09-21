const express = require("express");
const router = express.Router();
const pool = require("../db");

router.post("/", async (req, res) => {
  try {
    const { listOfIDs } = req.body;

    // simpele validatie
    if (!Array.isArray(listOfIDs)) {
      return res.status(400).json({ error: 'ids moet een array zijn' });
    }
    if (listOfIDs.length === 0) {
      return res.json([]); // niets op te halen
    }
    // optioneel: limiet om misbruik te voorkomen
    if (listOfIDs.length > 1000) {
      return res.status(413).json({ error: 'Te veel IDs in één keer' });
    }
    // optioneel: type-check (integers)
    if (!listOfIDs.every(n => Number.isInteger(n))) {
      return res.status(400).json({ error: 'Alle ids moeten integers zijn' });
    }

    // Belangrijk: gebruik ANY($1) met een array-parameter
    const query = `
      SELECT *
      FROM products
      WHERE id = ANY($1)
    `;
    const { rows } = await pool.query(query, [listOfIDs]);

    res.json(rows);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Interne serverfout' });
  }
});

module.exports = router;

