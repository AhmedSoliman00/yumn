"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { usePathname } from "@/i18n/navigation";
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
  const pathname = usePathname();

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
  const [modalPathname, setModalPathname] = React.useState<string | null>(null);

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
    setModalPathname(null);
  }, []);

  const beginModal = React.useCallback(() => {
    closeAllModals();
    setModalPathname(pathname);
  }, [closeAllModals, pathname]);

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
      beginModal();
      setRegisterModal({ interest, projectId, unitId });
    },
    [beginModal],
  );

  const openContact = React.useCallback(() => {
    beginModal();
    setContactOpen(true);
  }, [beginModal]);

  const openCallback = React.useCallback(() => {
    beginModal();
    setCallbackOpen(true);
  }, [beginModal]);

  const openShare = React.useCallback(
    (unitId: string) => {
      beginModal();
      setShareTarget({ kind: "unit", id: unitId });
    },
    [beginModal],
  );

  const openShareProject = React.useCallback(
    (projectId: string) => {
      beginModal();
      setShareTarget({ kind: "project", id: projectId });
    },
    [beginModal],
  );

  const openAuth = React.useCallback(() => {
    beginModal();
    setAuthOpen(true);
  }, [beginModal]);

  const openBooking = React.useCallback(
    (unitId: string, isVisit: boolean) => {
      beginModal();
      setBookingModal({ unitId, isVisit });
    },
    [beginModal],
  );

  const openLightbox = React.useCallback(
    (items: LightboxItem[], index: number, solo?: boolean) => {
      beginModal();
      setLightboxModal({ items, index, solo });
    },
    [beginModal],
  );

  const modalsMatchRoute = modalPathname === pathname;
  const activeRegisterModal = modalsMatchRoute ? registerModal : null;
  const activeContactOpen = modalsMatchRoute && contactOpen;
  const activeCallbackOpen = modalsMatchRoute && callbackOpen;
  const activeShareTarget = modalsMatchRoute ? shareTarget : null;
  const activeAuthOpen = modalsMatchRoute && authOpen;
  const activeBookingModal = modalsMatchRoute ? bookingModal : null;
  const activeLightboxModal = modalsMatchRoute ? lightboxModal : null;
  const shareUnitId =
    activeShareTarget?.kind === "unit" ? activeShareTarget.id : null;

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
      registerModal: activeRegisterModal,
      openRegister,
      contactOpen: activeContactOpen,
      openContact,
      callbackOpen: activeCallbackOpen,
      openCallback,
      shareTarget: activeShareTarget,
      shareUnitId,
      openShare,
      openShareProject,
      authOpen: activeAuthOpen,
      openAuth,
      bookingModal: activeBookingModal,
      openBooking,
      lightboxModal: activeLightboxModal,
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
      activeRegisterModal,
      openRegister,
      activeContactOpen,
      openContact,
      activeCallbackOpen,
      openCallback,
      activeShareTarget,
      shareUnitId,
      openShare,
      openShareProject,
      activeAuthOpen,
      openAuth,
      activeBookingModal,
      openBooking,
      activeLightboxModal,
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

