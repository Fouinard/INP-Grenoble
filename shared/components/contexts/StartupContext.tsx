import Logger from "@/shared/services/logger/Logger";
import { createContext, ReactNode, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef } from "react";

type StartupContextValue = {
    markScreenReady: () => void;
    holdSplash: () => () => void;
};

const StartupContext = createContext<StartupContextValue | null>(null);

type Props = {
    children: ReactNode;
    onReady: () => void;
    timeoutMs?: number;
};

export function StartupProvider({ children, onReady, timeoutMs = 5000 }: Props) {
    const holds = useRef(0);
    const screenReady = useRef(false);
    const done = useRef(false);

    const hide = useCallback(() => {
        if (done.current) return;
        done.current = true;
        onReady();
        Logger.info("Splash screen hidden", { screenReady: screenReady.current, holds: holds.current });
    }, [onReady]);

    const tryHide = useCallback(() => {
        if (done.current || !screenReady.current) return;
        requestAnimationFrame(() => {
            if (holds.current === 0) hide();
        });
    }, [hide]);

    const markScreenReady = useCallback(() => {
        screenReady.current = true;
        tryHide();
    }, [tryHide]);

    const holdSplash = useCallback(() => {
        holds.current++;
        let released = false;
        return () => {
            if (released) return;
            released = true;
            holds.current--;
            tryHide();
        };
    }, [tryHide]);

    useEffect(() => {
        const t = setTimeout(() => {
            if (!done.current) {
                Logger.warn("Splash screen hidden due to timeout", { screenReady: screenReady.current, holds: holds.current });
                hide();
            }
        }, timeoutMs);
        return () => clearTimeout(t);
    }, [hide, timeoutMs]);

    const value = useMemo(() => ({ markScreenReady, holdSplash }), [markScreenReady, holdSplash]);
    return <StartupContext.Provider value={value}>{children}</StartupContext.Provider>;
}

export function useStartup() {
    const ctx = useContext(StartupContext);
    if (!ctx) throw new Error("useStartup must be used within a <StartupProvider>");
    return ctx;
}

export function useSplashHold(isReady: boolean) {
    const { holdSplash } = useStartup();
    useLayoutEffect(() => {
        if (isReady) return;
        return holdSplash();
    }, [isReady, holdSplash]);
}