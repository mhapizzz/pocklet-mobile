import { uuidv7 } from "uuidv7";
import { dbPromise, initDb } from "./db";
import { getDeviceId } from "./device";

let initialized = false;
const ensureDb = async () => {
  if (!initialized) {
    await initDb();
    initialized = true;
  }
};

export interface Operation {
  id: string;
  device_id: string;
  type: "INCOME" | "EXPENSE";
  amount: number;
  currency: string;
  account_id: string;
  created_at: number;
}

const insertOperation = async (
  accountId: string,
  amount: number,
  currency: string,
  type: "INCOME" | "EXPENSE",
) => {
  await ensureDb();
  const db = await dbPromise;
  const deviceId = await getDeviceId();
  const id = uuidv7();
  const createdAt = Date.now();

  await db.runAsync(
    `INSERT INTO operations (id, device_id, type, amount, currency, account_id, created_at) 
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, deviceId, type, amount, currency, accountId, createdAt],
  );

  return id;
};

export const createIncome = async (
  accountId: string,
  amount: number,
  currency: string,
): Promise<string> => {
  // Amount for income should be positive
  const signedAmount = Math.abs(amount);
  return insertOperation(accountId, signedAmount, currency, "INCOME");
};

export const createExpense = async (
  accountId: string,
  amount: number,
  currency: string,
): Promise<string> => {
  // Amount for expense should be negative
  const signedAmount = -Math.abs(amount);
  return insertOperation(accountId, signedAmount, currency, "EXPENSE");
};

export const getAccountBalance = async (accountId: string): Promise<number> => {
  await ensureDb();
  const db = await dbPromise;
  const result = await db.getFirstAsync<{ balance: number }>(
    "SELECT SUM(amount) as balance FROM operations WHERE account_id = ?",
    [accountId],
  );

  return result?.balance ?? 0;
};

export const listOperations = async (
  accountId: string,
): Promise<Operation[]> => {
  await ensureDb();
  const db = await dbPromise;
  return await db.getAllAsync<Operation>(
    "SELECT * FROM operations WHERE account_id = ? ORDER BY created_at DESC",
    [accountId],
  );
};
