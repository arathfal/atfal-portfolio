BEGIN;

ALTER TABLE projects ADD COLUMN IF NOT EXISTS featured_order integer;

-- Legacy featured projects have no selection history. Keep the three newest.
WITH ranked AS (
  SELECT id, row_number() OVER (
    ORDER BY featured_order DESC NULLS LAST, created_at DESC, id DESC
  ) AS position
  FROM projects
  WHERE featured
)
UPDATE projects
SET featured = false, featured_order = NULL
FROM ranked
WHERE projects.id = ranked.id AND ranked.position > 3;

COMMIT;
