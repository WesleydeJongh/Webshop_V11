const express = require("express");
const router = express.Router();
const pool = require("../db");

router.get("/", async (req, res) => {
  try {
    let limit = parseInt(req.query.limit ?? "100", 10);
    let offset = parseInt(req.query.offset ?? "0", 10);
    const searchItem = (req.query.searchItem || "").trim();

    if (!Number.isFinite(limit) || limit <= 0) limit = 100;
    if (limit > 500) limit = 500;
    if (!Number.isFinite(offset) || offset < 0) offset = 0;

    let rows;

    //if (searchItem == 'undefined'){
    if (!searchItem){
      const result = await pool.query(
        `
        SELECT
          id, name, description, image_url, article1, article2, article3,
          COUNT(*) OVER () AS total
        FROM products
        ORDER BY id
        LIMIT $1 OFFSET $2
        `,
        [limit, offset]
      );
    rows = result.rows;
    } else {
      const result = await pool.query(
        `
          WITH ts AS (
            SELECT
              websearch_to_tsquery('dutch', $3)        AS tsq,
              lower(unaccent($3))                      AS q
          ),
          ranked AS (
            SELECT
              p.id, p.name, p.description, p.image_url, p.article1, p.article2, p.article3,
              ts_rank_cd(p.search_tsv, ts.tsq)                         AS fts_score,
              similarity(p.search_text, ts.q)                          AS trigram_score
            FROM products p
            CROSS JOIN ts
            WHERE
              -- FTS-hit óf infix-hit (beide benutten indexen)
              p.search_tsv @@ ts.tsq
              OR p.search_text ILIKE ('%' || ts.q || '%')
          )
          SELECT
            *,
            COUNT(*) OVER () AS total
          FROM ranked
          ORDER BY
            -- weging: pas aan naar smaak
            (fts_score * 1.0) + (trigram_score * 0.8) DESC,
            id
          LIMIT $1 OFFSET $2;
        `,
        [limit, offset, searchItem]
      );
      rows = result.rows;
    }

    const total = rows.length > 0 ? Number(rows[0].total) : 0;
    const items = rows.map(({ total, ...rest }) => rest);


   // const totalResult = await pool.query("SELECT COUNT(*)::int AS total FROM products");
   // const total = totalResult.rows[0].total;

    //res.json({ items: rows, limit, offset, total });
    res.json({ items, limit, offset, total });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Kon logs niet ophalen." });
  }
});

module.exports = router;

/*
http://localhost:5000/api/search?limit=12&offset=0&searchItem=smart
dus de frontend voert de URL is van de backend

In server.js voer je in dat die URL vervolgens naar het correct bestand gaat kijken

Na 'api/search' voeg je parameters toe na '?' en meerdere splits je door '&'


Dit moet je uitvoeren op de database voor de zoek functie


ALTER TABLE products
  ADD COLUMN IF NOT EXISTS search_text text;



CREATE EXTENSION unaccent;

UPDATE products
SET search_text = lower(
  unaccent(
    coalesce(name,'') || ' ' ||
    coalesce(description,'') || ' ' ||
    coalesce(article1,'') || ' ' ||
    coalesce(article2,'') || ' ' ||
    coalesce(article3,'')
  )
);



CREATE EXTENSION pg_trgm;

CREATE INDEX IF NOT EXISTS idx_products_search_text_trgm
  ON products USING GIN (search_text gin_trgm_ops);




CREATE OR REPLACE FUNCTION update_search_text()
RETURNS trigger AS $$
BEGIN
  NEW.search_text :=
    lower(
      unaccent(
        coalesce(NEW.name,'') || ' ' ||
        coalesce(NEW.description,'') || ' ' ||
        coalesce(NEW.article1,'') || ' ' ||
        coalesce(NEW.article2,'') || ' ' ||
        coalesce(NEW.article3,'')
      )
    );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_update_search_text ON products;

CREATE TRIGGER trg_update_search_text
BEFORE INSERT OR UPDATE ON products
FOR EACH ROW
EXECUTE FUNCTION update_search_text();  

*/