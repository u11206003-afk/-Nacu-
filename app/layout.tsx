import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "名字留在海裡：Nacu 的手機",
  description: "一款以手機介面展開的寫實懸疑推理遊戲。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-Hant"><body>{children}</body></html>;
}
