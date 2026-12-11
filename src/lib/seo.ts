import type { Metadata } from "next";

export const siteConfig = {
  name: "Voz Segura",
  version: "v1.0.0",
  description:
    "Plataforma segura para registro e acompanhamento de denúncias e envio de elogios, reclamações, sugestões ou solicitações à Ouvidoria.",
  locale: "pt_BR",
} as const;

function resolveSiteUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;

  if (configuredUrl) return new URL(configuredUrl);
  if (vercelUrl) return new URL(`https://${vercelUrl}`);

  if (process.env.NODE_ENV === "production") {
    throw new Error("NEXT_PUBLIC_SITE_URL or a Vercel production URL is required in production");
  }

  return new URL("http://localhost:3000");
}

export const siteUrl = resolveSiteUrl();

type PageMetadataOptions = {
  title: string;
  description: string;
};

export function createPageMetadata({ title, description }: PageMetadataOptions): Metadata {
  const socialTitle = `${title} | ${siteConfig.name}`;

  return {
    title,
    description,
    openGraph: {
      type: "website",
      locale: siteConfig.locale,
      siteName: siteConfig.name,
      title: socialTitle,
      description,
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: `${siteConfig.name} — canal seguro`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: ["/twitter-image"],
    },
  };
}
