import type { Metadata } from "next";
import { Press_Start_2P } from "next/font/google"; // Fontul de Gaming
import "./globals.css";

// Îl configurăm
const pixelFont = Press_Start_2P({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-pixel", // Asta se leagă de CSS-ul de mai sus
});

export const metadata: Metadata = {
  title: "Mara's Handball Quest",
  description: "Will you be my player 2?",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${pixelFont.variable} font-pixel antialiased`}>
        {children}
      </body>
    </html>
  );
}