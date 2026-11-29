import type { Metadata } from "next";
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
import { Toaster } from "@/components/ui/sonner";
import { AppStateProvider } from "@/features/app-state/AppStateProvider";
import { PrototypeRibbon } from "@/features/layout/PrototypeRibbon";
import { SiteHeader } from "@/features/layout/SiteHeader";
import { SiteFooter } from "@/features/layout/SiteFooter";
import { FloatingActions } from "@/features/layout/FloatingActions";
import { RegisterModal } from "@/features/registration/RegisterModal";
import { ContactModal } from "@/features/layout/ContactModal";
import { ShareModal } from "@/features/unit-detail/ShareModal";
import { AuthModal } from "@/features/auth/AuthModal";
import { BookingModal } from "@/features/booking/BookingModal";
import { LightboxModal } from "@/features/layout/LightboxModal";
import "../globals.css";

const alexandria = Alexandria({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["arabic", "latin"],
  variable: "--font-alexandria",
  display: "swap",
});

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
    metadataBase: new URL("https://yumn.sa"),
    title,
    description,
    openGraph: {
      title,
      description,
      siteName,
      locale: locale === "ar" ? "ar_SA" : "en_US",
      alternateLocale: locale === "ar" ? ["en_US"] : ["ar_SA"],
      type: "website",
      images: [
        {
          url: "/images/ext_day.jpg",
          width: 1196,
          height: 767,
          alt: siteName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/ext_day.jpg"],
    },
    alternates: {
      canonical: `/${locale}`,
      languages: {
        ar: "/ar",
        en: "/en",
        "x-default": "/ar",
      },
    },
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
              <PrototypeRibbon />
              <SiteHeader />
              {children}
              <SiteFooter />
              <FloatingActions />
              <RegisterModal />
              <ContactModal />
              <ShareModal />
              <AuthModal />
              <BookingModal />
              <LightboxModal />
              <Toaster position={dir === "rtl" ? "bottom-left" : "bottom-right"} />
            </AppStateProvider>
          </DirectionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
