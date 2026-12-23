import { openDatabaseSync, type SQLiteDatabase } from "expo-sqlite";

export const DATABASE_NAME = "glass-stock.db";
export const db: SQLiteDatabase = openDatabaseSync(DATABASE_NAME);
