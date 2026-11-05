"use client";

import { AuthContextType, User } from '@/app/types';
import { TENANT_TYPES } from '@/helpers/dictionary';
import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

const USER_STORAGE_KEY = "app_user";
const auditor = TENANT_TYPES.MSSP_AUDITOR;
const internal = TENANT_TYPES.COMPANY_INTERNAL;

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    const isCompanyInternal = user?.tenant_type === internal;
    const isMssp = user?.tenant_type === auditor;

    useEffect(() => {
        const storedUser = localStorage.getItem(USER_STORAGE_KEY);

        if (storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser) as User;
                if (parsedUser && typeof parsedUser.email === "string") {
                    setUser(parsedUser);
                }
            } catch (e) {
                console.error("Error al parsear el usuario guardado", e);
                localStorage.removeItem(USER_STORAGE_KEY);
            }
        }

        setIsLoading(false);
    }, []);


    const login = (userData: User) => {
        setUser(userData);
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem(USER_STORAGE_KEY);
        localStorage.removeItem("activeOrgId");


        localStorage.removeItem("app_auth");
        localStorage.removeItem("app_token");
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, isLoading, isCompanyInternal, isMssp }}>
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