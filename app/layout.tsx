import type { Metadata } from "next";
import { Geist, Indie_Flower } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const indieFlower = Indie_Flower({ variable: "--font-indie-flower", weight: "400", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Media Archive", template: "%s · Media Archive" },
  description: "Keep an archive of the books, shows, music, videos and projects you love — and share it.",
};

// Runs before paint so the saved theme and sidebar state never flash.
const themeScript = `try{var d=document.documentElement,t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))d.classList.add('dark');if(localStorage.getItem('nav')==='collapsed')d.classList.add('nav-collapsed')}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${indieFlower.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* Icon font: display=block avoids flashing ligature text like "menu_book" before it loads. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font, @next/next/google-font-display */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@24,400,0..1,0&display=block"
        />
      </head>
      <body className="min-h-screen font-sans">
        {children}
      </body>
    </html>
  );
}
