import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import QueryProvider from '../lib/query-client'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Asset Map View',
  description: 'Interactive asset tracking and management system',
  icons: {
    icon: '/favicon.svg',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              // Auto-refresh on syntax errors (like Win+R)
              window.addEventListener('error', function(e) {
                if (e.message && e.message.includes('Invalid or unexpected token')) {
                  console.log('Syntax error detected, auto-refreshing...');
                  setTimeout(() => {
                    window.location.reload();
                  }, 1000);
                }
              });
              
              // Also catch unhandled promise rejections
              window.addEventListener('unhandledrejection', function(e) {
                if (e.reason && e.reason.message && e.reason.message.includes('Invalid or unexpected token')) {
                  console.log('Promise rejection with syntax error, auto-refreshing...');
                  setTimeout(() => {
                    window.location.reload();
                  }, 1000);
                }
              });
            `,
          }}
        />
      </head>
      <body className={inter.className}>
        <QueryProvider>
          {children}
        </QueryProvider>
      </body>
    </html>
  )
}