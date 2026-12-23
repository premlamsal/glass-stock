import { db } from "@/db/connection";
import type { SQLiteDatabase } from "expo-sqlite";

export type BrandStatus = "active" | "inactive";

export interface BrandItem {
  id: string;
  name: string;
  description: string;
  status: BrandStatus;
}

const BRANDS_TABLE = "brands";

const DEFAULT_BRANDS: BrandItem[] = [
  { id: "b1", name: "GlassCo", description: "Premium glass manufacturer", status: "active" },
  { id: "b2", name: "ClearView", description: "Clear glass products", status: "active" },
];

export function getBrandsDatabase(): SQLiteDatabase {
  return db;
}

export async function initBrandsDatabase(): Promise<void> {
  const database = getBrandsDatabase();
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS ${BRANDS_TABLE} (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'active',
      created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
      updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
    );
    CREATE INDEX IF NOT EXISTS idx_brands_status ON ${BRANDS_TABLE}(status);
  `);
}

export async function getBrands(): Promise<BrandItem[]> {
  const database = getBrandsDatabase();
  const rows = await database.getAllAsync<{
    id: string;
    name: string;
    description: string;
    status: BrandStatus;
  }>(`SELECT id, name, description, status FROM ${BRANDS_TABLE} ORDER BY name ASC`);
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    status: row.status,
  }));
}

export async function addBrand(brand: Omit<BrandItem, "id">): Promise<string> {
  const database = getBrandsDatabase();
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  await database.runAsync(
    `INSERT INTO ${BRANDS_TABLE} (id, name, description, status) VALUES (?, ?, ?, ?)`,
    [id, brand.name, brand.description, brand.status],
  );
  return id;
}

export async function updateBrand(brand: BrandItem): Promise<void> {
  const database = getBrandsDatabase();
  await database.runAsync(
    `UPDATE ${BRANDS_TABLE} SET name = ?, description = ?, status = ?, updated_at = strftime('%s', 'now') WHERE id = ?`,
    [brand.name, brand.description, brand.status, brand.id],
  );
}

export async function deleteBrand(id: string): Promise<void> {
  const database = getBrandsDatabase();
  await database.runAsync(`DELETE FROM ${BRANDS_TABLE} WHERE id = ?`, [id]);
}

export async function seedDefaultBrandsIfEmpty(): Promise<void> {
  const existing = await getBrands();
  if (existing.length > 0) {
    return;
  }
  const database = getBrandsDatabase();
  for (const brand of DEFAULT_BRANDS) {
    await database.runAsync(
      `INSERT OR IGNORE INTO ${BRANDS_TABLE} (id, name, description, status) VALUES (?, ?, ?, ?)`,
      [brand.id, brand.name, brand.description, brand.status],
    );
  }
}
