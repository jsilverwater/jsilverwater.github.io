import { SiteHeader, siteName } from "../components/SiteHeader";
import { themeScript } from "../lib/theme";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Mathematics & Computer Science",
    template: `%s | ${siteName}`,
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <SiteHeader />
        {children}
        <footer>
          <div className="frame py-6">
            © {new Date().getFullYear()} {siteName}
          </div>
        </footer>
      </body>
    </html>
  );
}
