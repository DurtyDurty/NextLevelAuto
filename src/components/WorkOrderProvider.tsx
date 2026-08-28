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
  services: [],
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
  addServices: (services: ServicePackage[], vehicleSlug: VehicleSlug) => void;
  removeService: (id: string) => void;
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

  /**
   * Adds one or more jobs to the order and opens the drawer.
   *
   * Additive and deduplicated by id: a customer can tick three items on the
   * Service package tile, then add an install, then come back for a bundle,
   * and the order accumulates instead of replacing. Re-adding something
   * already on the order is a no-op rather than a duplicate line.
   */
  const addServices = useCallback(
    (services: ServicePackage[], vehicleSlug: VehicleSlug) => {
      if (services.length === 0) return;

      setState((s) => {
        const have = new Set(s.services.map((x) => x.id));
        const added = services
          .filter((svc) => !have.has(svc.id))
          .map<WorkOrderService>((svc) => ({
            id: svc.id,
            n: svc.n + (svc.labor ? " (labor)" : ""),
            p: svc.p,
            d: svc.d,
            quote: svc.quote,
            t: svc.t,
          }));

        return {
          ...s,
          services: [...s.services, ...added],
          vehicleSlug,
          // Only prefill the model if the customer hasn't picked one themselves.
          model: s.vehicleSlug === null ? defaultModelFor(vehicleSlug) : s.model,
        };
      });

      setMenuOpen(false);
      setDrawerOpen(true);
      toast(
        services.length === 1 ? `${services[0].n} added` : `${services.length} jobs added`,
      );
    },
    [toast],
  );

  /** One bundle card's Book button. */
  const pickService = useCallback(
    (service: ServicePackage, vehicleSlug: VehicleSlug) => {
      addServices([service], vehicleSlug);
    },
    [addServices],
  );

  const removeService = useCallback((id: string) => {
    setState((s) => ({ ...s, services: s.services.filter((x) => x.id !== id) }));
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
      addServices,
      removeService,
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
      addServices,
      removeService,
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
