-- Store scores as 0–10 (decimals). Legacy rows used 0–10000 integer points.
ALTER TABLE "scores" ALTER COLUMN "score" SET DATA TYPE double precision USING (
  CASE
    WHEN "score"::double precision > 10 THEN ROUND(("score"::double precision / 1000.0)::numeric, 2)::double precision
    ELSE ROUND("score"::numeric, 2)::double precision
  END
);
