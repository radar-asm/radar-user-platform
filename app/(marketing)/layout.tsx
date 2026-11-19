import HomeNav from '@/components/(marketing)/home.tsx/Nav'
import { Footer } from './page'
export default function MarketingLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen flex flex-col bg-[#f2f4f7] text-[#1a1f26] font-sans selection:bg-blue-600 selection:text-white">
            {/* Navbar global sticky para la parte pública */}
            <div className="max-w-6xl mx-auto px-4 pt-4 w-full">
                <HomeNav />
            </div>
            <main className="flex-1">
                {children}
            </main>
            <Footer />
        </div>
    );
}