import { db } from "@/db/connection";
import type { SQLiteDatabase } from "expo-sqlite";

export type ProductStatus = "active" | "inactive";

export interface ProductItem {
  id: string;
  name: string;
  description: string;
  price: number;
  sku: string;
  status: ProductStatus;
}

const PRODUCTS_TABLE = "products";

const DEFAULT_PRODUCTS: ProductItem[] = [
  {
    id: "p1",
    name: "Tumbler Glass",
    description: "Clear drinking glass",
    price: 12.5,
    sku: "TG-001",
    status: "active",
  },
  {
    id: "p2",
    name: "Wine Glass",
    description: "Stemmed wine glass",
    price: 18.0,
    sku: "WG-002",
    status: "active",
  },
  {
    id: "p3",
    name: "Beer Mug",
    description: "Heavy handle beer mug",
    price: 15.0,
    sku: "BM-003",
    status: "inactive",
  },
];

export function getProductsDatabase(): SQLiteDatabase {
  return db;
}

export async function initProductsDatabase(): Promise<void> {
  const database = getProductsDatabase();
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS ${PRODUCTS_TABLE} (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      price REAL NOT NULL DEFAULT 0,
      sku TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'active',
      created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
      updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
    );
    CREATE INDEX IF NOT EXISTS idx_products_status ON ${PRODUCTS_TABLE}(status);
  `);
}

export async function getProducts(): Promise<ProductItem[]> {
  const database = getProductsDatabase();
  const rows = await database.getAllAsync<{
    id: string;
    name: string;
    description: string;
    price: number;
    sku: string;
    status: ProductStatus;
  }>(`SELECT id, name, description, price, sku, status FROM ${PRODUCTS_TABLE} ORDER BY name ASC`);
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    price: row.price,
    sku: row.sku,
    status: row.status,
  }));
}

export async function addProduct(product: Omit<ProductItem, "id">): Promise<string> {
  const database = getProductsDatabase();
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  await database.runAsync(
    `INSERT INTO ${PRODUCTS_TABLE} (id, name, description, price, sku, status) VALUES (?, ?, ?, ?, ?, ?)`,
    [id, product.name, product.description, product.price, product.sku, product.status],
  );
  return id;
}

export async function updateProduct(product: ProductItem): Promise<void> {
  const database = getProductsDatabase();
  await database.runAsync(
    `UPDATE ${PRODUCTS_TABLE} SET name = ?, description = ?, price = ?, sku = ?, status = ?, updated_at = strftime('%s', 'now') WHERE id = ?`,
    [product.name, product.description, product.price, product.sku, product.status, product.id],
  );
}

export async function deleteProduct(id: string): Promise<void> {
  const database = getProductsDatabase();
  await database.runAsync(`DELETE FROM ${PRODUCTS_TABLE} WHERE id = ?`, [id]);
}

export async function seedDefaultProductsIfEmpty(): Promise<void> {
  const existing = await getProducts();
  if (existing.length > 0) {
    return;
  }
  const database = getProductsDatabase();
  for (const product of DEFAULT_PRODUCTS) {
    await database.runAsync(
      `INSERT OR IGNORE INTO ${PRODUCTS_TABLE} (id, name, description, price, sku, status) VALUES (?, ?, ?, ?, ?, ?)`,
      [product.id, product.name, product.description, product.price, product.sku, product.status],
    );
  }
}
