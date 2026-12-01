"use client";

import type { AuthContextType, User } from "@/app/types";
import { TENANT_TYPES } from '@/helpers/dictionary';
import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

const auditor = TENANT_TYPES.MSSP_AUDITOR;
const internal = TENANT_TYPES.COMPANY_INTERNAL;

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({
    children,
    initialUser = null,
}: {
    children: ReactNode;
    initialUser?: User | null;
}) => {
    const [user, setUser] = useState<User | null>(initialUser);

    const isCompanyInternal = user?.tenant_type === internal;
    const isMssp = user?.tenant_type === auditor;

    const login = (userData: User) => {
        setUser(userData);
    };

    const logout = () => {
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                login,
                logout,
                isLoading: false,
                isCompanyInternal,
                isMssp,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth debe ser usado dentro de un AuthProvider");
    }
    return context;
};