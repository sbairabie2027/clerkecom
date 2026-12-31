import { Outfit } from "next/font/google";
import "./globals.css";
import { AppContextProvider,  } from "@/context/AppContext";
import { Toaster } from "react-hot-toast";
import { ClerkProvider } from "@clerk/nextjs";

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components


const outfit = Outfit({ subsets: ['latin'], weight: ["300", "400", "500"] })

export const metadata = {
  title: "Sassi Shop - Online Electronics Store | Smartphones, Laptops & More",
  description: "Sassi Shop – Morocco's trusted online store for smartphones, laptops, headphones & accessories. Best prices, secure checkout & fast delivery across Morocco.",
  keywords: "smartphone Morocco, laptop shop, electronics store, headphones, online shopping, Sassi Shop",
  icons: { 
    icon: '/icon.svg',
    shortcut: '/icon.svg',
    apple: '/icon.svg',
  },
  openGraph: {
    title: "Sassi Shop - Online Electronics Store Morocco",
    description: "Sassi Shop – Morocco's trusted online store for smartphones, laptops, headphones & accessories.",
    url: "https://sassi-shop.vercel.app",
    siteName: "Sassi Shop",
    type: "website",
    locale: "en_MA",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default function RootLayout({ children }) {
  
  return (
    <ClerkProvider>
      <html lang="en" >
        <body className={`${outfit.className}  antialiased text-gray-700`}  >
          <Toaster />
          <AppContextProvider>
            
            {children}
            
          </AppContextProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
