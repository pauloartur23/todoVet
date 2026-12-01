ALTER TABLE tb_produtos ADD COLUMN codigo VARCHAR(30);
ALTER TABLE tb_produtos ADD COLUMN categoria VARCHAR(60);
ALTER TABLE tb_produtos ADD COLUMN estoque_minimo INTEGER NOT NULL DEFAULT 0;

CREATE UNIQUE INDEX uk_produtos_codigo ON tb_produtos (LOWER(codigo));