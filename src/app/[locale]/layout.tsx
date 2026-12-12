import type { Metadata, Viewport } from "next";
import { Alexandria } from "next/font/google";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import {
  getMessages,
  getTranslations,
  setRequestLocale,
} from "next-intl/server";
import { DirectionProvider } from "@radix-ui/react-direction";
import { routing } from "@/i18n/routing";
import {
  SITE_URL,
  buildLocalizedAlternates,
  buildSocialMetadata,
} from "@/lib/seo";
import { Toaster } from "@/components/ui/sonner";
import { AppStateProvider } from "@/features/app-state/AppStateProvider";
import { SiteHeader } from "@/features/layout/SiteHeader";
import { SiteFooter } from "@/features/layout/SiteFooter";
import { FloatingActions } from "@/features/layout/FloatingActions";
import { RegisterModal } from "@/features/registration/RegisterModal";
import { ContactModal } from "@/features/layout/ContactModal";
import { ShareModal } from "@/features/unit-detail/ShareModal";
import { AuthModal } from "@/features/auth/AuthModal";
import { BookingModal } from "@/features/booking/BookingModal";
import { CallbackModal } from "@/features/booking/CallbackModal";
import { LightboxModal } from "@/features/layout/LightboxModal";
import "../globals.css";

const alexandria = Alexandria({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["arabic", "latin"],
  variable: "--font-alexandria",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#090c0b",
  width: "device-width",
  initialScale: 1,
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: "Metadata" });
  const title = t("homeTitle");
  const description = t("homeDesc");
  const siteName = t("siteName");

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    applicationName: siteName,
    authors: [{ name: siteName, url: SITE_URL }],
    creator: siteName,
    publisher: siteName,
    keywords:
      locale === "ar"
        ? [
            "يُمن للاستثمار",
            "عقارات الرياض",
            "شقق للبيع في الرياض",
            "شقق للإيجار في الرياض",
            "سليل التعاون",
            "التطوير العقاري",
          ]
        : [
            "Yumn Investment",
            "Riyadh real estate",
            "apartments in Riyadh",
            "Saleel Al Taawun",
            "Saudi real estate development",
          ],
    formatDetection: {
      telephone: false,
      email: false,
      address: false,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    ...buildSocialMetadata({
      locale,
      title,
      description,
      siteName,
      ogImagePath: `/${locale}/opengraph-image`,
    }),
    alternates: buildLocalizedAlternates(locale, ""),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <html lang={locale} dir={dir} className={alexandria.variable}>
      <body className="min-h-screen bg-white text-[var(--ink)] font-sans antialiased">
        <NextIntlClientProvider messages={messages}>
          <DirectionProvider dir={dir}>
            <AppStateProvider>
              <SiteHeader />
              {children}
              <SiteFooter />
              <FloatingActions />
              <RegisterModal />
              <ContactModal />
              <ShareModal />
              <AuthModal />
              <BookingModal />
              <CallbackModal />
              <LightboxModal />
              <Toaster position={dir === "rtl" ? "bottom-left" : "bottom-right"} />
            </AppStateProvider>
          </DirectionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
