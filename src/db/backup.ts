import type { SQLiteBindValue, SQLiteDatabase } from 'expo-sqlite';

import { tableNames, tableSchemas, type BackupTables } from '@/lib/backup';

const columnsOf = (table: (typeof tableNames)[number]) => Object.keys(tableSchemas[table].shape);

export async function exportTables(db: SQLiteDatabase) {
  const data: Record<string, unknown[]> = {};
  // One transaction, so a quest completed halfway through cannot split the copy.
  await db.withTransactionAsync(async () => {
    for (const table of tableNames) {
      data[table] = await db.getAllAsync(`SELECT ${columnsOf(table).join(', ')} FROM ${table}`);
    }
  });
  return data;
}

/** Replaces everything. If any row fails, the transaction puts the old data back. */
export async function importTables(db: SQLiteDatabase, data: BackupTables) {
  await db.withTransactionAsync(async () => {
    for (const table of [...tableNames].reverse()) await db.runAsync(`DELETE FROM ${table}`);
    for (const table of tableNames) {
      const columns = columnsOf(table);
      const sql = `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`;
      for (const row of data[table] as Record<string, SQLiteBindValue>[]) {
        await db.runAsync(sql, ...columns.map((column) => row[column]));
      }
    }
  });
}
