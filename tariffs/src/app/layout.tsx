import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "Tariffs",
  description: "Тарифы с таймером и акциями",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body className="min-h-dvh bg-white text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}
