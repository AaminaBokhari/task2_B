import { Plus_Jakarta_Sans } from 'next/font/google';
import CosmicBackground from '@/components/CosmicBackground/CosmicBackground';
import FilmGrain from '@/components/FilmGrain/FilmGrain';
import CursorSparkles from '@/components/CursorSparkles/CursorSparkles';
import '@/styles/globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

export const metadata = {
  title: 'fomi.art — Creative Studio',
  description: 'A premium AI image generation studio. Cosmic aesthetics, cinematic generation, professional results.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('fomi-theme');if(t==='light'){document.documentElement.classList.remove('dark')}else{document.documentElement.classList.add('dark')}}catch(e){}})()`,
          }}
        />
      </head>
      <body className={`${plusJakarta.variable} font-sans antialiased`}>
        <CosmicBackground />
        <CursorSparkles />
        <FilmGrain />
        {children}
      </body>
    </html>
  );
}
