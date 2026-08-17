"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface User {
    email: string;
    // Podés sumar más campos aquí a futuro (ej: id, role, tenantId)
}

interface AuthContextType {
    user: User | null;
    login: (email: string) => void;
    logout: () => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    // Al cargar la app, intentamos recuperar el usuario del localStorage (para persistir F5)
    useEffect(() => {
        const storedUser = localStorage.getItem("app_user");
        if (storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            } catch (e) {
                console.error("Error al parsear el usuario guardado", e);
            }
        }
        setIsLoading(false);
    }, []);

    const login = (email: string) => {
        const userData = { email };
        setUser(userData);
        localStorage.setItem("app_user", JSON.stringify(userData));
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem("app_user");
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
};

// Hook personalizado para consumir el contexto fácilmente
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth debe ser usado dentro de un AuthProvider");
    }
    return context;
};