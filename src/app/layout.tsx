import type { Metadata } from "next";
import { AppProviders } from "@/components/app-providers";
import "./globals.css";
import { siteConfig, siteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  creator: siteConfig.name,
  publisher: siteConfig.name,
  category: "technology",
  keywords: [
    "ouvidoria",
    "denúncia",
    "canal de denúncia",
    "denúncia anônima",
    "denúncia segura",
    "denúncia online",
    "denúncia digital",
    "denúncia confidencial",
    "denúncia ética",
    "denúncia corporativa",
    "denúncia empresarial",
    "denúncia governamental",
    "denúncia pública",
    "denúncia privada",
    "denúncia social",
    "denúncia comunitária",
    "denúncia ambiental",
    "denúncia de assédio",
    "denúncia de corrupção",
    "denúncia de fraude",
    "denúncia de abuso",
    "denúncia de discriminação",
    "denúncia de violência",
    "denúncia de crime",
  ],
  referrer: "origin-when-cross-origin",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/assets/icons/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/assets/icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/assets/icons/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/assets/icons/android-chrome-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: [{ url: "/assets/icons/android-chrome-192x192.png", type: "image/png" }],
    apple: [
      {
        url: "/assets/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: siteConfig.name,
  },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    siteName: siteConfig.name,
    title: siteConfig.name,
    description: siteConfig.description,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: `${siteConfig.name} — denúncias e Ouvidoria`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
    images: ["/twitter-image"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth">
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
