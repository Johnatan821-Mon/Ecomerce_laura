-- Stock inicial: 1 unidad para cada presentación que todavía no tiene stock ni lotes.
-- Se carga en un lote "INICIAL" que vence en un año y queda registrado en el historial de inventario.
-- Las presentaciones que ya tienen stock o lotes cargados en el panel no se tocan.

CREATE TEMP TABLE "_stock_inicial" AS
SELECT v."id", p."name" AS "productName", concat_ws(' · ', v."flavor", v."size") AS "variantLabel"
FROM "variants" v
JOIN "products" p ON p."id" = v."productId"
WHERE v."stock" = 0
  AND NOT EXISTS (SELECT 1 FROM "lots" l WHERE l."variantId" = v."id");

INSERT INTO "lots" ("id", "variantId", "code", "expiresAt", "quantity")
SELECT gen_random_uuid(), s."id", 'INICIAL', now() + interval '1 year', 1
FROM "_stock_inicial" s;

INSERT INTO "stock_movements" ("id", "variantId", "productName", "variantLabel", "delta", "reason", "lotCode", "by")
SELECT gen_random_uuid(), s."id", s."productName", s."variantLabel", 1, 'Stock inicial', 'INICIAL', 'Sistema'
FROM "_stock_inicial" s;

UPDATE "variants" SET "stock" = 1 WHERE "id" IN (SELECT "id" FROM "_stock_inicial");

DROP TABLE "_stock_inicial";
