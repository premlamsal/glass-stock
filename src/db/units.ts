import { openDatabaseSync, type SQLiteDatabase } from "expo-sqlite";

export type UnitStatus = "active" | "inactive";

export interface UnitItem {
  id: string;
  name: string;
  description: string;
  status: UnitStatus;
}

const DATABASE_NAME = "glass-stock.db";
const UNITS_TABLE = "units";

const DEFAULT_UNITS: UnitItem[] = [
  { id: "u1", name: "pcs", description: "Pieces / count", status: "active" },
  { id: "u2", name: "kg", description: "Kilograms", status: "active" },
  { id: "u3", name: "g", description: "Grams", status: "active" },
  { id: "u4", name: "ml", description: "Milliliters", status: "active" },
  { id: "u5", name: "l", description: "Liters", status: "active" },
  { id: "u6", name: "box", description: "Box", status: "active" },
  { id: "u7", name: "pack", description: "Pack", status: "active" },
];

let db: SQLiteDatabase | null = null;

export function getDatabase(): SQLiteDatabase {
  if (db === null) {
    db = openDatabaseSync(DATABASE_NAME);
  }
  return db;
}

export async function initDatabase(): Promise<void> {
  const database = getDatabase();
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS ${UNITS_TABLE} (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'active',
      created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
      updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
    );
    CREATE INDEX IF NOT EXISTS idx_units_status ON ${UNITS_TABLE}(status);
  `);
}

export async function getUnits(): Promise<UnitItem[]> {
  const database = getDatabase();
  const rows = await database.getAllAsync<{
    id: string;
    name: string;
    description: string;
    status: UnitStatus;
  }>(`SELECT id, name, description, status FROM ${UNITS_TABLE} ORDER BY name ASC`);
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    status: row.status,
  }));
}

export async function addUnit(unit: Omit<UnitItem, "id">): Promise<string> {
  const database = getDatabase();
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  await database.runAsync(
    `INSERT INTO ${UNITS_TABLE} (id, name, description, status) VALUES (?, ?, ?, ?)`,
    [id, unit.name, unit.description, unit.status],
  );
  return id;
}

export async function updateUnit(unit: UnitItem): Promise<void> {
  const database = getDatabase();
  await database.runAsync(
    `UPDATE ${UNITS_TABLE} SET name = ?, description = ?, status = ?, updated_at = strftime('%s', 'now') WHERE id = ?`,
    [unit.name, unit.description, unit.status, unit.id],
  );
}

export async function deleteUnit(id: string): Promise<void> {
  const database = getDatabase();
  await database.runAsync(`DELETE FROM ${UNITS_TABLE} WHERE id = ?`, [id]);
}

export async function seedDefaultsIfEmpty(): Promise<void> {
  const existing = await getUnits();
  if (existing.length > 0) {
    return;
  }
  const database = getDatabase();
  await database.withTransactionAsync(async () => {
    for (const unit of DEFAULT_UNITS) {
      await database.runAsync(
        `INSERT OR IGNORE INTO ${UNITS_TABLE} (id, name, description, status) VALUES (?, ?, ?, ?)`,
        [unit.id, unit.name, unit.description, unit.status],
      );
    }
  });
}
