import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React from 'react';
import { cn } from "@/lib/utils";

export default function PrefetchLink({ url, name, className, children }: { url: string, name: string, className: string, children?: React.ReactNode }) {
    const router = useRouter(); // Hook de navegación para prefetch explícito
    const handlePrefetch = React.useCallback(
        (url: string) => {
            if (url && router) {
                router.prefetch(url);
            }
        },
        [router]
    );
    return (
        <Link
            href={url}
            className={cn("font-medium", className)}
            prefetch={true}
            onMouseEnter={() => handlePrefetch(url)}
            onFocus={() => handlePrefetch(url)}
        >  {children ? children : name}
        </Link>
    )
}