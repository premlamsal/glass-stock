import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  addUnit as dbAddUnit,
  deleteUnit as dbDeleteUnit,
  getUnits,
  initDatabase,
  seedDefaultsIfEmpty,
  updateUnit as dbUpdateUnit,
  type UnitItem,
  type UnitStatus,
} from "@/db/units";

interface UnitsContextValue {
  units: UnitItem[];
  loading: boolean;
  addUnit: (name: string, description: string, status?: UnitStatus) => Promise<string>;
  updateUnit: (unit: UnitItem) => Promise<void>;
  deleteUnit: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const UnitsContext = createContext<UnitsContextValue | null>(null);

export function useUnits() {
  const context = useContext(UnitsContext);
  if (context === null) {
    throw new Error("useUnits must be used within a UnitsProvider");
  }
  return context;
}

export function UnitsProvider({ children }: { children: ReactNode }) {
  const [units, setUnits] = useState<UnitItem[] | null>(null);

  const fetchUnits = useCallback(async () => {
    await initDatabase();
    await seedDefaultsIfEmpty();
    return getUnits();
  }, []);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      const rows = await fetchUnits();
      if (isMounted) {
        setUnits(rows);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [fetchUnits]);

  const loading = units === null;

  const loadUnits = useCallback(async () => {
    const rows = await fetchUnits();
    setUnits(rows);
  }, [fetchUnits]);

  const handleAddUnit = useCallback(
    async (name: string, description: string, status: UnitStatus = "active") => {
      const id = await dbAddUnit({ name, description, status });
      await loadUnits();
      return id;
    },
    [loadUnits],
  );

  const handleUpdateUnit = useCallback(
    async (unit: UnitItem) => {
      await dbUpdateUnit(unit);
      await loadUnits();
    },
    [loadUnits],
  );

  const handleDeleteUnit = useCallback(
    async (id: string) => {
      await dbDeleteUnit(id);
      await loadUnits();
    },
    [loadUnits],
  );

  const handleRefresh = useCallback(async () => {
    await loadUnits();
  }, [loadUnits]);

  const value: UnitsContextValue = {
    units: units ?? [],
    loading,
    addUnit: handleAddUnit,
    updateUnit: handleUpdateUnit,
    deleteUnit: handleDeleteUnit,
    refresh: handleRefresh,
  };

  return (
    <UnitsContext.Provider value={value}>
      {children}
    </UnitsContext.Provider>
  );
}
