"use client";
import React from "react";
import { PopupModal } from "react-calendly";
import { useState } from "react";
import { Calendar } from "lucide-react";
import { Button } from '@/components/ui/button';
import { CardFooter } from '@/components/ui/card';
import { useAuth } from '@/context/AuthContext';

export default function Action() {
    const { user } = useAuth()
    const [isOpen, setIsOpen] = useState(false);
    const email: string = process.env.NEXT_PUBLIC_CALENDLY_EMAIL || "EMAIL"
    const CALENDLY_URL = `https://calendly.com/${email}/30min`;


    return (
        <CardFooter className="pt-4 border-t border-zinc-900">

            <Button
                onClick={() => setIsOpen(true)}
                className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs h-10 shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
            >
                <Calendar className="size-4" />
                Schedule a Demo
            </Button>

            {/* Modal flotante de Calendly integrado */}
            <PopupModal
                url={CALENDLY_URL}
                // rootElement es requerido por Next.js para renderizar el portal fuera del DOM principal
                rootElement={document.getElementById("root") || document.body}
                open={isOpen}
                onModalClose={() => setIsOpen(false)}
                prefill={{
                    email: user?.email,
                }}

            />
        </CardFooter>
    );
}