"use client";

import React, { useState, useEffect } from "react";
import { PopupModal } from "react-calendly";
import { Calendar } from "lucide-react";
import { Button } from '@/components/ui/button';

export default function Action() {
    const [isOpen, setIsOpen] = useState(false);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    const email: string = process.env.NEXT_PUBLIC_CALENDLY_EMAIL || "EMAIL";
    const CALENDLY_URL = `https://calendly.com/${email}/30min`;

    if (!isMounted) {
        return (
            <Button
                disabled
                className="w-full bg-amber-500/50 text-zinc-950 font-bold text-xs h-10 flex items-center justify-center gap-2"
            >
                <Calendar className="size-4" />
                Schedule a Demo
            </Button>
        );
    }

    return (
        <>
            <Button
                onClick={() => setIsOpen(true)}
                className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs h-10 shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
            >
                <Calendar className="size-4" />
                Schedule a Demo
            </Button>

            {/* Modal flotante de Calendly seguro para el cliente */}
            <PopupModal
                url={CALENDLY_URL}
                rootElement={document.body}
                open={isOpen}
                onModalClose={() => setIsOpen(false)}
            />
        </>
    );
}