import { db } from "@/db/connection";
import type { SQLiteDatabase } from "expo-sqlite";

export type CategoryStatus = "active" | "inactive";

export interface CategoryItem {
  id: string;
  name: string;
  description: string;
  status: CategoryStatus;
}

const CATEGORIES_TABLE = "categories";

const DEFAULT_CATEGORIES: CategoryItem[] = [
  { id: "c1", name: "Drinkware", description: "Glasses and cups", status: "active" },
  { id: "c2", name: "Glassware", description: "Glass items", status: "active" },
  { id: "c3", name: "Accessories", description: "Related accessories", status: "active" },
];

export function getCategoriesDatabase(): SQLiteDatabase {
  return db;
}

export async function initCategoriesDatabase(): Promise<void> {
  const database = getCategoriesDatabase();
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS ${CATEGORIES_TABLE} (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'active',
      created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
      updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
    );
    CREATE INDEX IF NOT EXISTS idx_categories_status ON ${CATEGORIES_TABLE}(status);
  `);
}

export async function getCategories(): Promise<CategoryItem[]> {
  const database = getCategoriesDatabase();
  const rows = await database.getAllAsync<{
    id: string;
    name: string;
    description: string;
    status: CategoryStatus;
  }>(`SELECT id, name, description, status FROM ${CATEGORIES_TABLE} ORDER BY name ASC`);
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    status: row.status,
  }));
}

export async function addCategory(category: Omit<CategoryItem, "id">): Promise<string> {
  const database = getCategoriesDatabase();
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  await database.runAsync(
    `INSERT INTO ${CATEGORIES_TABLE} (id, name, description, status) VALUES (?, ?, ?, ?)`,
    [id, category.name, category.description, category.status],
  );
  return id;
}

export async function updateCategory(category: CategoryItem): Promise<void> {
  const database = getCategoriesDatabase();
  await database.runAsync(
    `UPDATE ${CATEGORIES_TABLE} SET name = ?, description = ?, status = ?, updated_at = strftime('%s', 'now') WHERE id = ?`,
    [category.name, category.description, category.status, category.id],
  );
}

export async function deleteCategory(id: string): Promise<void> {
  const database = getCategoriesDatabase();
  await database.runAsync(`DELETE FROM ${CATEGORIES_TABLE} WHERE id = ?`, [id]);
}

export async function seedDefaultCategoriesIfEmpty(): Promise<void> {
  const existing = await getCategories();
  if (existing.length > 0) {
    return;
  }
  const database = getCategoriesDatabase();
  for (const category of DEFAULT_CATEGORIES) {
    await database.runAsync(
      `INSERT OR IGNORE INTO ${CATEGORIES_TABLE} (id, name, description, status) VALUES (?, ?, ?, ?)`,
      [category.id, category.name, category.description, category.status],
    );
  }
}
