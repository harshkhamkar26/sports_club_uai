import type { Metadata } from "next";
import {
  Big_Shoulders,
  Instrument_Sans,
  Source_Serif_4,
} from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ADMIN_ROLES, getAuthContext } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/supabase/server";

const bigShoulders = Big_Shoulders({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-big-shoulders",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-source-serif",
  display: "swap",
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-instrument-sans",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://sports-club-uai.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "UAI Sports Club — Universal AI University",
    template: "%s | UAI Sports Club",
  },
  description:
    "We don’t just play the game. We build the legacy. Official digital headquarters of the Universal AI University Sports Club.",
  openGraph: {
    type: "website",
    siteName: "UAI Sports Club",
    title: "UAI Sports Club — More than a club. A legacy in motion.",
    description:
      "Official sports heritage, UAI Sports Olympics, trophy room, alumni network, and member portal of Universal AI University.",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const auth = await getAuthContext();
  const hasAdminAccess =
    auth.isApproved && auth.roles.some((r) => ADMIN_ROLES.includes(r));
  const supabaseReady = isSupabaseConfigured();

  return (
    <html
      lang="en"
      className={`${bigShoulders.variable} ${sourceSerif.variable} ${instrumentSans.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-chalk text-night">
        {!supabaseReady ? (
          <div className="border-b border-night/20 bg-brass px-4 py-2 text-center text-xs font-semibold uppercase tracking-[0.1em] text-night">
            Sample Data Mode · Public views show clearly labeled demonstration
            records until Supabase environment variables are connected.
          </div>
        ) : null}

        <SiteHeader
          isAuthenticated={Boolean(auth.userId)}
          isApproved={auth.isApproved}
          hasAdminAccess={hasAdminAccess}
        />

        <main className="flex-1">{children}</main>

        <SiteFooter />
      </body>
    </html>
  );
}
