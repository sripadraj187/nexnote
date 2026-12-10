import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "NexNote.ai — Your AI Notebook",
    template: "%s | NexNote.ai",
  },
  description:
    "AI-native student notebook. Ask questions, get beautifully structured answers with KaTeX equations, diagrams, code, and exam-ready formatting.",
  keywords: ["AI notebook", "student AI tutor", "math solver", "KaTeX", "study notes"],
  openGraph: {
    title: "NexNote.ai — Your AI Notebook",
    description: "Ask. Learn. Write.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full antialiased">{children}</body>
    </html>
  );
}
