import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { MaintenanceView } from "@/components/shared/maintenance-view";
import { Toaster } from "@/components/ui/sonner";
import { isMaintenanceModeEnabled, MAINTENANCE_CONFIG } from "@/config/maintenance";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export function generateMetadata(): Metadata {
  if (isMaintenanceModeEnabled()) {
    return {
      title: `${MAINTENANCE_CONFIG.badge} | ${MAINTENANCE_CONFIG.appName}`,
      description: MAINTENANCE_CONFIG.message,
    };
  }

  return {
    title: "Spare Parts POS System",
    description: "Production-ready Spare Parts Shop POS and Inventory Management Platform",
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const maintenanceEnabled = isMaintenanceModeEnabled();

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full font-sans">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          {maintenanceEnabled ? <MaintenanceView /> : children}
          <Toaster position="top-right" richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}
