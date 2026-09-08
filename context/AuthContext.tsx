"use client";

import { AuthContextType, User } from '@/app/types';
import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";



const AUTH_STORAGE_KEY = "app_auth";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    const isCompanyInternal = ["company_internal", "internal_owner"].includes(user?.tenant_type ?? "");
    const isMssp = user?.tenant_type === "mssp_auditor" || user?.tenant_type === "mssp";

    useEffect(() => {
        const storedAuth = localStorage.getItem(AUTH_STORAGE_KEY);

        if (storedAuth) {
            try {
                const parsedAuth = JSON.parse(storedAuth) as { user?: User | null; token?: string | null };

                if (parsedAuth.user && typeof parsedAuth.user.email === "string") {
                    setUser(parsedAuth.user);
                }

                if (typeof parsedAuth.token === "string") {
                    setToken(parsedAuth.token);
                }
            } catch (e) {
                console.error("Error al parsear la autenticación guardada", e);
            }
        } else {
            const storedUser = localStorage.getItem("app_user");
            const storedToken = localStorage.getItem("app_token");

            if (storedUser) {
                try {
                    const parsedUser = JSON.parse(storedUser) as User;
                    if (parsedUser && typeof parsedUser.email === "string") {
                        setUser(parsedUser);
                    }
                } catch (e) {
                    console.error("Error al parsear el usuario guardado", e);
                }
            }

            if (storedToken) {
                try {
                    const parsedToken = JSON.parse(storedToken) as string;
                    if (typeof parsedToken === "string") {
                        setToken(parsedToken);
                    }
                } catch (e) {
                    console.error("Error al parsear el token guardado", e);
                }
            }
        }

        setIsLoading(false);
    }, []);

    const login = (userData: User, tokenValue: string) => {
        const authData = {
            user: userData,
            token: tokenValue,
        };

        setUser(userData);
        setToken(tokenValue);
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
        localStorage.setItem("app_user", JSON.stringify(userData));
        localStorage.setItem("app_token", JSON.stringify(tokenValue));
    };

    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem(AUTH_STORAGE_KEY);
        localStorage.removeItem("app_user");
        localStorage.removeItem("app_token");
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout, isLoading, isCompanyInternal, isMssp }}>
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