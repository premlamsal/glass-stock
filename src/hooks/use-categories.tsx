import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  addCategory as dbAddCategory,
  deleteCategory as dbDeleteCategory,
  getCategories,
  initCategoriesDatabase,
  seedDefaultCategoriesIfEmpty,
  updateCategory as dbUpdateCategory,
  type CategoryItem,
  type CategoryStatus,
} from "@/db/categories";

interface CategoriesContextValue {
  categories: CategoryItem[];
  loading: boolean;
  addCategory: (name: string, description: string, status?: CategoryStatus) => Promise<string>;
  updateCategory: (category: CategoryItem) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const CategoriesContext = createContext<CategoriesContextValue | null>(null);

export function useCategories() {
  const context = useContext(CategoriesContext);
  if (context === null) {
    throw new Error("useCategories must be used within a CategoriesProvider");
  }
  return context;
}

export function CategoriesProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<CategoryItem[] | null>(null);

  const fetchCategories = useCallback(async () => {
    await initCategoriesDatabase();
    await seedDefaultCategoriesIfEmpty();
    return getCategories();
  }, []);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      const rows = await fetchCategories();
      if (isMounted) {
        setCategories(rows);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [fetchCategories]);

  const loading = categories === null;

  const loadCategories = useCallback(async () => {
    const rows = await fetchCategories();
    setCategories(rows);
  }, [fetchCategories]);

  const handleAddCategory = useCallback(
    async (name: string, description: string, status: CategoryStatus = "active") => {
      const id = await dbAddCategory({ name, description, status });
      await loadCategories();
      return id;
    },
    [loadCategories],
  );

  const handleUpdateCategory = useCallback(
    async (category: CategoryItem) => {
      await dbUpdateCategory(category);
      await loadCategories();
    },
    [loadCategories],
  );

  const handleDeleteCategory = useCallback(
    async (id: string) => {
      await dbDeleteCategory(id);
      await loadCategories();
    },
    [loadCategories],
  );

  const handleRefresh = useCallback(async () => {
    await loadCategories();
  }, [loadCategories]);

  const value: CategoriesContextValue = {
    categories: categories ?? [],
    loading,
    addCategory: handleAddCategory,
    updateCategory: handleUpdateCategory,
    deleteCategory: handleDeleteCategory,
    refresh: handleRefresh,
  };

  return (
    <CategoriesContext.Provider value={value}>
      {children}
    </CategoriesContext.Provider>
  );
}
