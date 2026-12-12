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

export interface ShareTarget {
  kind: "unit" | "project";
  id: string;
}

export interface AppStateContextValue {
  user: DemoUser | null;
  signIn: (mobile: string) => void;
  signOut: () => void;
  savedUnitIds: Record<string, boolean>;
  toggleSaveUnit: (unitId: string) => void;
  savedProjectIds: Record<string, boolean>;
  toggleSaveProject: (projectId: string) => void;
  savedArticleSlugs: Record<string, boolean>;
  toggleSaveArticle: (slug: string) => void;
  bookings: BookingRecord[];
  unitStatusOverrides: UnitStatusOverrides;
  bookUnit: (unitId: string) => string;
  registerModal: RegisterModalState | null;
  openRegister: (interest?: string, projectId?: string, unitId?: string) => void;
  contactOpen: boolean;
  openContact: () => void;
  callbackOpen: boolean;
  openCallback: () => void;
  shareTarget: ShareTarget | null;
  shareUnitId: string | null;
  openShare: (unitId: string) => void;
  openShareProject: (projectId: string) => void;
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
  const [savedProjectIds, setSavedProjectIds] = React.useState<Record<string, boolean>>({});
  const [savedArticleSlugs, setSavedArticleSlugs] = React.useState<Record<string, boolean>>({});
  const [bookings, setBookings] = React.useState<BookingRecord[]>([]);
  const [unitStatusOverrides, setUnitStatusOverrides] =
    React.useState<UnitStatusOverrides>({});

  const [registerModal, setRegisterModal] =
    React.useState<RegisterModalState | null>(null);
  const [contactOpen, setContactOpen] = React.useState(false);
  const [callbackOpen, setCallbackOpen] = React.useState(false);
  const [shareTarget, setShareTarget] = React.useState<ShareTarget | null>(null);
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
    setCallbackOpen(false);
    setShareTarget(null);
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

  const toggleSaveProject = React.useCallback(
    (projectId: string) => {
      const currentlySaved = Boolean(savedProjectIds[projectId]);
      setSavedProjectIds((prev) => {
        if (prev[projectId]) {
          const next = { ...prev };
          delete next[projectId];
          return next;
        }
        return { ...prev, [projectId]: true };
      });
      toast(
        currentlySaved
          ? tCommon("toasts.projectRemoved")
          : tCommon("toasts.projectSaved"),
      );
    },
    [savedProjectIds, tCommon],
  );

  const toggleSaveArticle = React.useCallback(
    (slug: string) => {
      const currentlySaved = Boolean(savedArticleSlugs[slug]);
      setSavedArticleSlugs((prev) => {
        if (prev[slug]) {
          const next = { ...prev };
          delete next[slug];
          return next;
        }
        return { ...prev, [slug]: true };
      });
      toast(
        currentlySaved
          ? tCommon("toasts.articleRemoved")
          : tCommon("toasts.articleSaved"),
      );
    },
    [savedArticleSlugs, tCommon],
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

  const openCallback = React.useCallback(() => {
    closeAllModals();
    setCallbackOpen(true);
  }, [closeAllModals]);

  const openShare = React.useCallback(
    (unitId: string) => {
      closeAllModals();
      setShareTarget({ kind: "unit", id: unitId });
    },
    [closeAllModals],
  );

  const openShareProject = React.useCallback(
    (projectId: string) => {
      closeAllModals();
      setShareTarget({ kind: "project", id: projectId });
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

  const shareUnitId = shareTarget?.kind === "unit" ? shareTarget.id : null;

  const value = React.useMemo<AppStateContextValue>(
    () => ({
      user,
      signIn,
      signOut,
      savedUnitIds,
      toggleSaveUnit,
      savedProjectIds,
      toggleSaveProject,
      savedArticleSlugs,
      toggleSaveArticle,
      bookings,
      unitStatusOverrides,
      bookUnit,
      registerModal,
      openRegister,
      contactOpen,
      openContact,
      callbackOpen,
      openCallback,
      shareTarget,
      shareUnitId,
      openShare,
      openShareProject,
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
      savedProjectIds,
      toggleSaveProject,
      savedArticleSlugs,
      toggleSaveArticle,
      bookings,
      unitStatusOverrides,
      bookUnit,
      registerModal,
      openRegister,
      contactOpen,
      openContact,
      callbackOpen,
      openCallback,
      shareTarget,
      shareUnitId,
      openShare,
      openShareProject,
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

