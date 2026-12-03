import type { Metadata } from "next";
import "./lab.css";

export const metadata: Metadata = {
  title: { default: "Intelligence in Motion · Graphics Lab", template: "%s · Graphics Lab" },
  description: "An independent real-time graphics research sandbox.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
