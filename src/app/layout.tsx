
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
  metadataBase: new URL("https://llm-cost-optimizer-pied-nu.vercel.app"),
  title: {
    default: "TokenWise | LLM Cost Optimizer",
    template: "%s | TokenWise",
  },
  description:
    "Analyze LLM spending, compare AI models, and discover opportunities to reduce your AI costs.",
  openGraph: {
    title: "TokenWise | LLM Cost Optimizer",
    description:
      "Optimize your AI spending with intelligent model recommendations and cost analysis.",
    siteName: "TokenWise",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1648,
        height: 928,
        alt: "TokenWise LLM Cost Optimizer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TokenWise | LLM Cost Optimizer",
    description:
      "Optimize your AI spending with intelligent model recommendations.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
