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
  metadataBase: new URL("https://rswolfnutrition.com"),
  title: "RS Wolf Nutrition - Online Supplements & Protein Store Morocco",
  description: "RS Wolf Nutrition – Morocco's trusted online store for authentic whey protein, creatine, mass gainers, pre-workout, BCAA & vitamins. Best prices & fast delivery across Morocco.",
  keywords: "RS Wolf Nutrition, rswolfnutrition, RS Nutrition, rsnutrition, protein Morocco, whey protein Maroc, creatine Morocco, mass gainer, BCAA, pre-workout, gym supplements Morocco, compléments alimentaires Maroc, nutrition sportive Maroc",
  alternates: {
    canonical: "/",
  },
  icons: { 
    icon: '/icon.svg',
    shortcut: '/icon.svg',
    apple: '/icon.svg',
  },
  openGraph: {
    title: "RS Wolf Nutrition - Sports Nutrition & Supplements Morocco",
    description: "RS Wolf Nutrition – Authentic whey protein, creatine, gainers, pre-workout & fitness supplements with fast delivery across Morocco.",
    url: "https://rswolfnutrition.com",
    siteName: "RS Wolf Nutrition",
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
