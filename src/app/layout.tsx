import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "SmartTutor | Learn Smarter. Teach Better.",
  description: "Find trusted tutors and book online lessons on SmartTutor.",
};
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="en"><body>{children}</body></html>;
}
