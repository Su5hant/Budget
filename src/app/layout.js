import { Inter } from "next/font/google";
import "./globals.css";
import ConditionalNavbar from '@/components/conditional-navbar'
import { Toaster } from '@/components/ui/toaster'
import { ThemeProvider } from '@/components/theme-provider'
import { ProfileProvider } from '@/contexts/ProfileContext'
import { TokenRefreshProvider } from '@/components/token-refresh-provider'
import { TutorialProvider } from '@/contexts/TutorialContext'
import Tutorial from '@/components/tutorial/Tutorial'

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Budget Tracker - Hierarchical Budget Management",
  description: "Professional budget tracking application with real-time expense monitoring and advanced reporting capabilities.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                function getInitialTheme() {
                  const savedTheme = localStorage.getItem('budget_theme');
                  if (savedTheme) {
                    return savedTheme;
                  }
                  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
                    return 'dark';
                  }
                  return 'light';
                }
                
                const theme = getInitialTheme();
                document.documentElement.classList.add(theme);
                
                if (!localStorage.getItem('budget_theme')) {
                  localStorage.setItem('budget_theme', theme);
                }
              })();
            `,
          }}
        />
      </head>
      <body className={`${inter.className} antialiased`}>
        <ThemeProvider>
          <TokenRefreshProvider>
            <ProfileProvider>
              <TutorialProvider>
                <div className="min-h-screen bg-background">
                  <ConditionalNavbar />
                  <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    {children}
                  </main>
                </div>
                <Toaster />
              </TutorialProvider>
            </ProfileProvider>
          </TokenRefreshProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
