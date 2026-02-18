import * as SQLite from "expo-sqlite";

export const dbPromise = SQLite.openDatabaseAsync("ledger.db");

export const initDb = async () => {
  const db = await dbPromise;

  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS operations (
      id TEXT PRIMARY KEY NOT NULL,
      device_id TEXT NOT NULL,
      type TEXT NOT NULL,
      amount INTEGER NOT NULL,
      currency TEXT NOT NULL,
      account_id TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
  `);
};
