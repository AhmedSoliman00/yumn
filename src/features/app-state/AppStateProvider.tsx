"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import type {
  BookingRecord,
  DemoUser,
  UnitStatusOverrides,
} from "@/lib/data/types";

export interface RegisterModalState {
  interest?: string;
  projectId?: string;
  unitId?: string;
}

export interface BookingModalState {
  unitId: string;
  isVisit: boolean;
}

export interface LightboxItem {
  src: string;
  alt: string;
  caption?: string;
}

export interface LightboxModalState {
  items: LightboxItem[];
  index: number;
  solo?: boolean;
}

export interface AppStateContextValue {
  user: DemoUser | null;
  signIn: (mobile: string) => void;
  signOut: () => void;
  savedUnitIds: Record<string, boolean>;
  toggleSaveUnit: (unitId: string) => void;
  bookings: BookingRecord[];
  unitStatusOverrides: UnitStatusOverrides;
  bookUnit: (unitId: string) => string;
  registerModal: RegisterModalState | null;
  openRegister: (interest?: string, projectId?: string, unitId?: string) => void;
  contactOpen: boolean;
  openContact: () => void;
  shareUnitId: string | null;
  openShare: (unitId: string) => void;
  authOpen: boolean;
  openAuth: () => void;
  bookingModal: BookingModalState | null;
  openBooking: (unitId: string, isVisit: boolean) => void;
  lightboxModal: LightboxModalState | null;
  openLightbox: (items: LightboxItem[], index: number, solo?: boolean) => void;
  closeAllModals: () => void;
  chatOpen: boolean;
  setChatOpen: React.Dispatch<React.SetStateAction<boolean>>;
  saleelTheme: boolean;
  setSaleelTheme: React.Dispatch<React.SetStateAction<boolean>>;
}

const AppStateContext = React.createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const tCommon = useTranslations("Common");

  const [user, setUser] = React.useState<DemoUser | null>(null);
  const [savedUnitIds, setSavedUnitIds] = React.useState<Record<string, boolean>>({});
  const [bookings, setBookings] = React.useState<BookingRecord[]>([]);
  const [unitStatusOverrides, setUnitStatusOverrides] =
    React.useState<UnitStatusOverrides>({});

  const [registerModal, setRegisterModal] =
    React.useState<RegisterModalState | null>(null);
  const [contactOpen, setContactOpen] = React.useState(false);
  const [shareUnitId, setShareUnitId] = React.useState<string | null>(null);
  const [authOpen, setAuthOpen] = React.useState(false);
  const [bookingModal, setBookingModal] =
    React.useState<BookingModalState | null>(null);
  const [lightboxModal, setLightboxModal] =
    React.useState<LightboxModalState | null>(null);

  const [chatOpen, setChatOpen] = React.useState(false);
  const [saleelTheme, setSaleelTheme] = React.useState(false);

  React.useEffect(() => {
    const root = document.documentElement;
    if (saleelTheme) {
      root.setAttribute("data-theme", "saleel");
    } else {
      root.removeAttribute("data-theme");
    }
    return () => {
      root.removeAttribute("data-theme");
    };
  }, [saleelTheme]);

  const closeAllModals = React.useCallback(() => {
    setRegisterModal(null);
    setContactOpen(false);
    setShareUnitId(null);
    setAuthOpen(false);
    setBookingModal(null);
    setLightboxModal(null);
  }, []);

  const signIn = React.useCallback((mobile: string) => {
    setUser({ mobile });
  }, []);

  const signOut = React.useCallback(() => {
    setUser(null);
    toast(tCommon("toasts.signedOut"));
  }, [tCommon]);

  const toggleSaveUnit = React.useCallback(
    (unitId: string) => {
      const currentlySaved = Boolean(savedUnitIds[unitId]);
      setSavedUnitIds((prev) => {
        if (prev[unitId]) {
          const next = { ...prev };
          delete next[unitId];
          return next;
        }
        return { ...prev, [unitId]: true };
      });
      toast(
        currentlySaved
          ? tCommon("toasts.unitRemoved")
          : tCommon("toasts.unitSaved"),
      );
    },
    [savedUnitIds, tCommon],
  );

  const bookUnit = React.useCallback((unitId: string) => {
    const ref = `YMN-${unitId}-${Date.now().toString().slice(-5)}`;
    setBookings((prev) => [...prev, { id: unitId, ref }]);
    setUnitStatusOverrides((prev) => ({ ...prev, [unitId]: "reserved" }));
    return ref;
  }, []);

  const openRegister = React.useCallback(
    (interest?: string, projectId?: string, unitId?: string) => {
      closeAllModals();
      setRegisterModal({ interest, projectId, unitId });
    },
    [closeAllModals],
  );

  const openContact = React.useCallback(() => {
    closeAllModals();
    setContactOpen(true);
  }, [closeAllModals]);

  const openShare = React.useCallback(
    (unitId: string) => {
      closeAllModals();
      setShareUnitId(unitId);
    },
    [closeAllModals],
  );

  const openAuth = React.useCallback(() => {
    closeAllModals();
    setAuthOpen(true);
  }, [closeAllModals]);

  const openBooking = React.useCallback(
    (unitId: string, isVisit: boolean) => {
      closeAllModals();
      setBookingModal({ unitId, isVisit });
    },
    [closeAllModals],
  );

  const openLightbox = React.useCallback(
    (items: LightboxItem[], index: number, solo?: boolean) => {
      closeAllModals();
      setLightboxModal({ items, index, solo });
    },
    [closeAllModals],
  );

  const value = React.useMemo<AppStateContextValue>(
    () => ({
      user,
      signIn,
      signOut,
      savedUnitIds,
      toggleSaveUnit,
      bookings,
      unitStatusOverrides,
      bookUnit,
      registerModal,
      openRegister,
      contactOpen,
      openContact,
      shareUnitId,
      openShare,
      authOpen,
      openAuth,
      bookingModal,
      openBooking,
      lightboxModal,
      openLightbox,
      closeAllModals,
      chatOpen,
      setChatOpen,
      saleelTheme,
      setSaleelTheme,
    }),
    [
      user,
      signIn,
      signOut,
      savedUnitIds,
      toggleSaveUnit,
      bookings,
      unitStatusOverrides,
      bookUnit,
      registerModal,
      openRegister,
      contactOpen,
      openContact,
      shareUnitId,
      openShare,
      authOpen,
      openAuth,
      bookingModal,
      openBooking,
      lightboxModal,
      openLightbox,
      closeAllModals,
      chatOpen,
      saleelTheme,
    ],
  );

  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppStateContextValue {
  const ctx = React.useContext(AppStateContext);
  if (!ctx) {
    throw new Error("useAppState must be used within an AppStateProvider");
  }
  return ctx;
}

