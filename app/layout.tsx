import type { Metadata } from "next";
import "./globals.css";
import ParticleBackground from "./components/ParticleBackground";

export const metadata: Metadata = {
  title: "LY Chat",
  description: "类 ChatGPT 对话系统",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" className="dark">
      <body className="min-h-screen antialiased">
        <ParticleBackground />
        {children}
      </body>
    </html>
  );
}
