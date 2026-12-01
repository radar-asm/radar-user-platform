"use client";

import { Button } from '@/components/ui/button';
import { Calendar } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { PopupModal } from "react-calendly";

const subscribeToNothing = () => () => {};
const getClientMountedSnapshot = () => true;
const getServerMountedSnapshot = () => false;

export default function Action() {
    const [isOpen, setIsOpen] = useState(false);
    const isMounted = useSyncExternalStore(
        subscribeToNothing,
        getClientMountedSnapshot,
        getServerMountedSnapshot,
    );

    const email: string = process.env.NEXT_PUBLIC_CALENDLY_EMAIL || "EMAIL";
    const CALENDLY_URL = `https://calendly.com/${email}/30min`;

    if (!isMounted) {
        return (
            <Button
                disabled
                className="w-full bg-amber-500/50  rounded-md text-white  font-bold text-xs h-10 flex items-center justify-center gap-2"
            >
                <Calendar className="size-4" />
                Schedule a Demo
            </Button>
        );
    }

    return (
        <>
            <Button
                onClick={() => { setIsOpen(true); }}
                className="w-full bg-blue-500 rounded-md hover:bg-blue-600 text-white font-bold text-xs h-10 shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
            >
                <Calendar className="size-4" />
                Schedule a Demo
            </Button>

            <PopupModal
                url={CALENDLY_URL}
                rootElement={document.body}
                open={isOpen}
                onModalClose={() => { setIsOpen(false); }}
            />
        </>
    );
}