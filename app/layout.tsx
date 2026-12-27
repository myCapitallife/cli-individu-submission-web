
import type { Metadata } from "next";
import "./globals.css";
import { Suspense } from "react";
import { AuthProvider } from "@/contexts/AuthContext";
import GlobalLoading, { LoadingFallback, RouteCommit } from "@/components/GlobalLoading";

export const metadata: Metadata = {
  title: "CLI Individual Submission",
  description: "Capital Life Individual Submission Portal",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <GlobalLoading />
        <Suspense fallback={<LoadingFallback />}>
          <RouteCommit />
          <AuthProvider>{children}</AuthProvider>
        </Suspense>
      </body>
    </html>
  );
}
