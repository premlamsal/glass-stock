import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  addProduct as dbAddProduct,
  deleteProduct as dbDeleteProduct,
  getProducts,
  initProductsDatabase,
  seedDefaultProductsIfEmpty,
  updateProduct as dbUpdateProduct,
  type ProductItem,
  type ProductStatus,
} from "@/db/product";

interface ProductsContextValue {
  products: ProductItem[];
  loading: boolean;
  addProduct: (
    name: string,
    description: string,
    price: number,
    sku: string,
    status?: ProductStatus,
  ) => Promise<string>;
  updateProduct: (product: ProductItem) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const ProductsContext = createContext<ProductsContextValue | null>(null);

export function useProducts() {
  const context = useContext(ProductsContext);
  if (context === null) {
    throw new Error("useProducts must be used within a ProductsProvider");
  }
  return context;
}

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<ProductItem[] | null>(null);

  const fetchProducts = useCallback(async () => {
    await initProductsDatabase();
    await seedDefaultProductsIfEmpty();
    return getProducts();
  }, []);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      const rows = await fetchProducts();
      if (isMounted) {
        setProducts(rows);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [fetchProducts]);

  const loading = products === null;

  const loadProducts = useCallback(async () => {
    const rows = await fetchProducts();
    setProducts(rows);
  }, [fetchProducts]);

  const handleAddProduct = useCallback(
    async (
      name: string,
      description: string,
      price: number,
      sku: string,
      status: ProductStatus = "active",
    ) => {
      const id = await dbAddProduct({ name, description, price, sku, status });
      await loadProducts();
      return id;
    },
    [loadProducts],
  );

  const handleUpdateProduct = useCallback(
    async (product: ProductItem) => {
      await dbUpdateProduct(product);
      await loadProducts();
    },
    [loadProducts],
  );

  const handleDeleteProduct = useCallback(
    async (id: string) => {
      await dbDeleteProduct(id);
      await loadProducts();
    },
    [loadProducts],
  );

  const handleRefresh = useCallback(async () => {
    await loadProducts();
  }, [loadProducts]);

  const value: ProductsContextValue = {
    products: products ?? [],
    loading,
    addProduct: handleAddProduct,
    updateProduct: handleUpdateProduct,
    deleteProduct: handleDeleteProduct,
    refresh: handleRefresh,
  };

  return (
    <ProductsContext.Provider value={value}>
      {children}
    </ProductsContext.Provider>
  );
}
