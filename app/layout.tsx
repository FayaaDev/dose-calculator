import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "حاسبة الاحتياج للأدوية",
  description: "حاسبة تفاعلية لتقدير تغطية المرضى واحتياج المخزون لأدوية الملاريا.",
  openGraph: {
    title: "حاسبة الاحتياج للأدوية",
    description: "تقدير تغطية المرضى والمخزون المطلوب بناءً على المعايير الطبية.",
    type: "website",
    locale: "ar_SA",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
