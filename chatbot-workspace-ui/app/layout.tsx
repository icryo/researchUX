import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { chatConfig } from "./chat-config";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: chatConfig.title,
  description: chatConfig.description,
  openGraph: {
    title: chatConfig.title,
    description: chatConfig.description,
    type: "website",
  },
  twitter: {
    card: "summary",
    title: chatConfig.title,
    description: chatConfig.description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              `(function(){try{var saved=localStorage.getItem('${chatConfig.storage.theme}');var dark=saved?saved==='dark':matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.dataset.theme=dark?'dark':'light';}catch(e){document.documentElement.dataset.theme='light';}})();`,
          }}
        />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        {children}
      </body>
    </html>
  );
}
