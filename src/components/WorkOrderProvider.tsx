"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { defaultModelFor } from "@data/vehicles";
import type {
  BookingTotals,
  Part,
  ServiceLocation,
  ServicePackage,
  ShipMode,
  VehicleSlug,
  WorkOrderPart,
  WorkOrderService,
  WorkOrderState,
} from "@/lib/types";
import { calcTotals } from "@/lib/workOrder";

/**
 * One provider for everything that spans pages: the hamburger menu, the work
 * order drawer, the order itself, and the toast.
 *
 * It lives in the root layout, so the order survives client-side navigation —
 * a customer can add a part on /parts, walk to /vehicles/rcf, pick a service,
 * and the drawer still has both.
 */

const EMPTY_STATE: WorkOrderState = {
  service: null,
  parts: [],
  loc: "shop",
  vehicleSlug: null,
  year: "2019",
  model: "IS F",
  miles: "",
  date: null,
  time: null,
  notes: "",
  name: "",
  email: "",
  phone: "",
  city: "",
  serviceAddress: "",
  policyAccepted: false,
};

interface WorkOrderContextValue {
  state: WorkOrderState;
  totals: BookingTotals;
  /** Drawer + menu visibility. */
  drawerOpen: boolean;
  menuOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleMenu: () => void;
  closeAll: () => void;
  /** Mutations. */
  pickService: (service: ServicePackage, vehicleSlug: VehicleSlug) => void;
  clearService: () => void;
  addPart: (part: Part, mode: ShipMode) => void;
  removePart: (index: number) => void;
  setLoc: (loc: ServiceLocation) => void;
  setField: <K extends keyof WorkOrderState>(key: K, value: WorkOrderState[K]) => void;
  reset: () => void;
  /** Toast. */
  toastMessage: string | null;
  toast: (message: string) => void;
}

const WorkOrderContext = createContext<WorkOrderContextValue | null>(null);

export function useWorkOrder(): WorkOrderContextValue {
  const ctx = useContext(WorkOrderContext);
  if (!ctx) throw new Error("useWorkOrder must be used inside <WorkOrderProvider>");
  return ctx;
}

export function WorkOrderProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WorkOrderState>(EMPTY_STATE);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMessage(null), 2200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const closeAll = useCallback(() => {
    setMenuOpen(false);
    setDrawerOpen(false);
  }, []);

  const openDrawer = useCallback(() => {
    setMenuOpen(false);
    setDrawerOpen(true);
  }, []);

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const toggleMenu = useCallback(() => {
    setDrawerOpen(false);
    setMenuOpen((v) => !v);
  }, []);

  // Escape closes whatever's open. Cheap, and expected.
  useEffect(() => {
    if (!drawerOpen && !menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAll();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, menuOpen, closeAll]);

  // Don't let the page scroll behind an open panel.
  useEffect(() => {
    const locked = drawerOpen || menuOpen;
    document.body.style.overflow = locked ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen, menuOpen]);

  const pickService = useCallback(
    (service: ServicePackage, vehicleSlug: VehicleSlug) => {
      const wo: WorkOrderService = {
        id: service.id,
        n: service.n + (service.labor ? " (labor)" : ""),
        p: service.p,
        d: service.d,
        quote: service.quote,
      };
      setState((s) => ({
        ...s,
        service: wo,
        vehicleSlug,
        // Only prefill the model if the customer hasn't picked one themselves.
        model: s.vehicleSlug === null ? defaultModelFor(vehicleSlug) : s.model,
      }));
      setMenuOpen(false);
      setDrawerOpen(true);
      toast(`${service.n} added`);
    },
    [toast],
  );

  const clearService = useCallback(() => {
    setState((s) => ({ ...s, service: null }));
  }, []);

  const addPart = useCallback(
    (part: Part, mode: ShipMode) => {
      const line: WorkOrderPart = {
        id: part.id,
        n: part.n,
        p: part.p,
        quote: part.quote,
        mode,
      };
      setState((s) => ({ ...s, parts: [...s.parts, line] }));
      toast(part.n + (mode === "shop" ? " — held at shop" : " — ships to you"));
    },
    [toast],
  );

  const removePart = useCallback((index: number) => {
    setState((s) => ({ ...s, parts: s.parts.filter((_, i) => i !== index) }));
  }, []);

  const setLoc = useCallback((loc: ServiceLocation) => {
    setState((s) => ({ ...s, loc }));
  }, []);

  const setField = useCallback(
    <K extends keyof WorkOrderState>(key: K, value: WorkOrderState[K]) => {
      setState((s) => ({ ...s, [key]: value }));
    },
    [],
  );

  const reset = useCallback(() => setState(EMPTY_STATE), []);

  const totals = useMemo(() => calcTotals(state), [state]);

  const value = useMemo<WorkOrderContextValue>(
    () => ({
      state,
      totals,
      drawerOpen,
      menuOpen,
      openDrawer,
      closeDrawer,
      toggleMenu,
      closeAll,
      pickService,
      clearService,
      addPart,
      removePart,
      setLoc,
      setField,
      reset,
      toastMessage,
      toast,
    }),
    [
      state,
      totals,
      drawerOpen,
      menuOpen,
      openDrawer,
      closeDrawer,
      toggleMenu,
      closeAll,
      pickService,
      clearService,
      addPart,
      removePart,
      setLoc,
      setField,
      reset,
      toastMessage,
      toast,
    ],
  );

  return <WorkOrderContext.Provider value={value}>{children}</WorkOrderContext.Provider>;
}
