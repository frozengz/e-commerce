import { pool } from "./pool";

const schema = `
  CREATE TABLE IF NOT EXISTS users (
    id            SERIAL PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT         NOT NULL,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS user_avatars (
    user_id    INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    data       BYTEA        NOT NULL,
    mime       VARCHAR(30)  NOT NULL,
    updated_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
  );
`;

async function main(): Promise<void> {
  await pool.query(schema);
  console.log("Миграция выполнена: таблицы users и user_avatars готовы");
  await pool.end();
}

main().catch((err) => {
  console.error("Ошибка миграции:", err);
  process.exit(1);
});
