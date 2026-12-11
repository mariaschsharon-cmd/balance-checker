import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Apple Gift Card — Everything Apple. One Gift.",
  description:
    "Give the gift of Apple products, accessories, apps, games, music, movies, TV shows, and more.",
  icons: {
    icon: "/apple.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
