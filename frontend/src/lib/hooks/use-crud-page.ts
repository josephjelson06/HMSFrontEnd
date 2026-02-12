import { useCallback, useState, useEffect } from "react";
import { toast } from "sonner";

/**
 * API interface that CRUD pages expect.
 * All entity APIs should conform to this shape.
 */
export interface CrudApi<T, TCreatePayload, TUpdatePayload> {
  list: (params: { page: number; limit: number; search?: string }) => Promise<{
    items: T[];
    pagination: { page: number; total: number };
  }>;
  create: (payload: TCreatePayload) => Promise<T>;
  update: (id: string, payload: TUpdatePayload) => Promise<T>;
  remove: (id: string) => Promise<void>;
}

/**
 * Configuration for the useCrudPage hook.
 */
export interface UseCrudPageConfig<
  T extends { id: string },
  TForm extends Record<string, unknown>,
  TCreatePayload,
  TUpdatePayload
> {
  /** API object with list, create, update, remove methods */
  api: CrudApi<T, TCreatePayload, TUpdatePayload>;
  /** Default form values */
  defaultForm: TForm;
  /** Entity name for toast messages (e.g., "Hotel", "Room") */
  entityName: string;
  /** Transform form to create payload */
  toCreatePayload: (form: TForm) => TCreatePayload;
  /** Transform form to update payload */
  toUpdatePayload: (form: TForm) => TUpdatePayload;
  /** Transform entity to form for editing */
  toForm: (entity: T) => TForm;
  /** Items per page */
  limit?: number;
}

/**
 * Return type for useCrudPage hook.
 */
export interface UseCrudPageReturn<T extends { id: string }, TForm> {
  // Data state
  items: T[];
  loading: boolean;
  error: string | null;
  total: number;
  
  // Pagination
  page: number;
  limit: number;
  setPage: (page: number) => void;
  
  // Search
  search: string;
  setSearch: (search: string) => void;
  submitSearch: () => void;
  
  // Form state
  form: TForm;
  setForm: React.Dispatch<React.SetStateAction<TForm>>;
  editing: T | null;
  formOpen: boolean;
  
  // Delete confirmation
  pendingDelete: T | null;
  confirmBusy: boolean;
  
  // Actions
  openCreate: () => void;
  openEdit: (entity: T) => void;
  openDelete: (entity: T) => void;
  closeForm: () => void;
  closeDelete: () => void;
  handleSubmit: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
  confirmDelete: () => Promise<void>;
  refresh: () => Promise<void>;
  
  // Form helpers
  handleChange: <K extends keyof TForm>(field: K, value: TForm[K]) => void;
}

/**
 * A comprehensive hook for CRUD list pages.
 * Encapsulates all common state and handlers for list, create, update, delete operations.
 */
export function useCrudPage<
  T extends { id: string },
  TForm extends Record<string, unknown>,
  TCreatePayload = TForm,
  TUpdatePayload = Partial<TForm>
>({
  api,
  defaultForm,
  entityName,
  toCreatePayload,
  toUpdatePayload,
  toForm,
  limit: defaultLimit = 20
}: UseCrudPageConfig<T, TForm, TCreatePayload, TUpdatePayload>): UseCrudPageReturn<T, TForm> {
  // Data state
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  
  // Pagination
  const [page, setPage] = useState(1);
  const [limit] = useState(defaultLimit);
  
  // Search
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  
  // Form state
  const [form, setForm] = useState<TForm>(defaultForm);
  const [editing, setEditing] = useState<T | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  
  // Delete confirmation
  const [pendingDelete, setPendingDelete] = useState<T | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  // Fetch data
  const fetchData = useCallback(
    async (nextPage = page, nextSearch = appliedSearch) => {
      setLoading(true);
      setError(null);
      try {
        const data = await api.list({
          page: nextPage,
          limit,
          search: nextSearch || undefined
        });
        setItems(data.items);
        setPage(data.pagination.page);
        setTotal(data.pagination.total);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : `Failed to load ${entityName.toLowerCase()}s`;
        setError(message);
      } finally {
        setLoading(false);
      }
    },
    [api, limit, page, appliedSearch, entityName]
  );

  // Initial fetch
  useEffect(() => {
    void fetchData(1, "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Refresh
  const refresh = useCallback(async () => {
    await fetchData(page, appliedSearch);
  }, [fetchData, page, appliedSearch]);

  // Search submit
  const submitSearch = useCallback(() => {
    setAppliedSearch(search);
    setPage(1);
    void fetchData(1, search);
  }, [search, fetchData]);

  // Form helpers
  const handleChange = useCallback(<K extends keyof TForm>(field: K, value: TForm[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  }, []);

  const resetForm = useCallback(() => {
    setForm(defaultForm);
    setEditing(null);
  }, [defaultForm]);

  // Actions
  const openCreate = useCallback(() => {
    resetForm();
    setFormOpen(true);
  }, [resetForm]);

  const openEdit = useCallback(
    (entity: T) => {
      setEditing(entity);
      setForm(toForm(entity));
      setFormOpen(true);
    },
    [toForm]
  );

  const openDelete = useCallback((entity: T) => {
    setPendingDelete(entity);
  }, []);

  const closeForm = useCallback(() => {
    setFormOpen(false);
    resetForm();
  }, [resetForm]);

  const closeDelete = useCallback(() => {
    setPendingDelete(null);
  }, []);

  // Submit handler
  const handleSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setError(null);
      try {
        if (editing) {
          await api.update(editing.id, toUpdatePayload(form));
          toast.success(`${entityName} updated`);
        } else {
          await api.create(toCreatePayload(form));
          toast.success(`${entityName} created`);
        }
        setFormOpen(false);
        resetForm();
        await fetchData(page, appliedSearch);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : `Failed to save ${entityName.toLowerCase()}`;
        setError(message);
        toast.error(message);
      }
    },
    [api, editing, form, entityName, toCreatePayload, toUpdatePayload, resetForm, fetchData, page, appliedSearch]
  );

  // Delete handler
  const confirmDelete = useCallback(async () => {
    if (!pendingDelete) return;
    setConfirmBusy(true);
    try {
      await api.remove(pendingDelete.id);
      toast.success(`${entityName} deleted`);
      setPendingDelete(null);
      await fetchData(page, appliedSearch);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : `Failed to delete ${entityName.toLowerCase()}`;
      setError(message);
      toast.error(message);
    } finally {
      setConfirmBusy(false);
    }
  }, [api, pendingDelete, entityName, fetchData, page, appliedSearch]);

  return {
    // Data state
    items,
    loading,
    error,
    total,
    
    // Pagination
    page,
    limit,
    setPage: useCallback((newPage: number) => {
      setPage(newPage);
      void fetchData(newPage, appliedSearch);
    }, [fetchData, appliedSearch]),
    
    // Search
    search,
    setSearch,
    submitSearch,
    
    // Form state
    form,
    setForm,
    editing,
    formOpen,
    
    // Delete confirmation
    pendingDelete,
    confirmBusy,
    
    // Actions
    openCreate,
    openEdit,
    openDelete,
    closeForm,
    closeDelete,
    handleSubmit,
    confirmDelete,
    refresh,
    
    // Form helpers
    handleChange
  };
}
