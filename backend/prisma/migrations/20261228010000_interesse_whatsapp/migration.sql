-- Contadores diários; não armazenam IP, sessão, mensagem ou dados de clientes.
CREATE TABLE "InteresseWhatsappSite" (
  dia DATE NOT NULL,
  origem TEXT NOT NULL,
  tipo TEXT NOT NULL,
  "itemId" TEXT NOT NULL DEFAULT '',
  nome TEXT NOT NULL DEFAULT '',
  cliques INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (dia, origem, tipo, "itemId")
);
