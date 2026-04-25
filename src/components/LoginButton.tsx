"use client";
import { signIn } from "next-auth/react";

export default function LoginButton({
    provider,
    children,
    className
}: {
    provider: string,
    children: React.ReactNode,
    className?: string
}) {
    return (
        <button
            onClick={() => signIn(provider)}
            className={className}
        >
            {children}
        </button>
    );
}
