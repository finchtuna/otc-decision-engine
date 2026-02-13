import type { Metadata } from "next";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "OTC Decision Engine",
  description: "AI-powered over-the-counter medication recommendation system",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100 antialiased">
        <ThemeProvider>
          <a href="#main-content" className="skip-to-content">
            Skip to main content
          </a>
          <div className="flex min-h-screen flex-col">
            <div className="flex-1">{children}</div>
            <footer className="border-t border-gray-200 dark:border-gray-800 px-4 py-6 text-center text-xs text-gray-500 dark:text-gray-400">
              <p className="max-w-2xl mx-auto">
                <strong>Medical Disclaimer:</strong> This tool is for informational purposes only and
                does not constitute medical advice. Always consult a healthcare professional before
                starting any medication. In case of emergency, call 911 or your local emergency number.
              </p>
            </footer>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
