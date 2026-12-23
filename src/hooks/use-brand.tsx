import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  addBrand as dbAddBrand,
  deleteBrand as dbDeleteBrand,
  getBrands,
  initBrandsDatabase,
  seedDefaultBrandsIfEmpty,
  updateBrand as dbUpdateBrand,
  type BrandItem,
  type BrandStatus,
} from "@/db/brand";

interface BrandsContextValue {
  brands: BrandItem[];
  loading: boolean;
  addBrand: (name: string, description: string, status?: BrandStatus) => Promise<string>;
  updateBrand: (brand: BrandItem) => Promise<void>;
  deleteBrand: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const BrandsContext = createContext<BrandsContextValue | null>(null);

export function useBrands() {
  const context = useContext(BrandsContext);
  if (context === null) {
    throw new Error("useBrands must be used within a BrandsProvider");
  }
  return context;
}

export function BrandsProvider({ children }: { children: ReactNode }) {
  const [brands, setBrands] = useState<BrandItem[] | null>(null);

  const fetchBrands = useCallback(async () => {
    await initBrandsDatabase();
    await seedDefaultBrandsIfEmpty();
    return getBrands();
  }, []);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      const rows = await fetchBrands();
      if (isMounted) {
        setBrands(rows);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [fetchBrands]);

  const loading = brands === null;

  const loadBrands = useCallback(async () => {
    const rows = await fetchBrands();
    setBrands(rows);
  }, [fetchBrands]);

  const handleAddBrand = useCallback(
    async (name: string, description: string, status: BrandStatus = "active") => {
      const id = await dbAddBrand({ name, description, status });
      await loadBrands();
      return id;
    },
    [loadBrands],
  );

  const handleUpdateBrand = useCallback(
    async (brand: BrandItem) => {
      await dbUpdateBrand(brand);
      await loadBrands();
    },
    [loadBrands],
  );

  const handleDeleteBrand = useCallback(
    async (id: string) => {
      await dbDeleteBrand(id);
      await loadBrands();
    },
    [loadBrands],
  );

  const handleRefresh = useCallback(async () => {
    await loadBrands();
  }, [loadBrands]);

  const value: BrandsContextValue = {
    brands: brands ?? [],
    loading,
    addBrand: handleAddBrand,
    updateBrand: handleUpdateBrand,
    deleteBrand: handleDeleteBrand,
    refresh: handleRefresh,
  };

  return (
    <BrandsContext.Provider value={value}>
      {children}
    </BrandsContext.Provider>
  );
}
