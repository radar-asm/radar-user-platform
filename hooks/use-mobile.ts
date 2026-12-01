import * as React from "react";

const MOBILE_BREAKPOINT = 768;
const MOBILE_MEDIA_QUERY = `(max-width: ${(MOBILE_BREAKPOINT - 1).toString()}px)`;

// 1. Creamos la query fuera del hook para no redescribirla en cada render
const subscribe = (callback: () => void) => {
  const mql = window.matchMedia(MOBILE_MEDIA_QUERY);
  mql.addEventListener("change", callback);
  return () => {
    mql.removeEventListener("change", callback);
  };
};

const getSnapshot = () => {
  return window.matchMedia(MOBILE_MEDIA_QUERY).matches;
};

export function useIsMobile() {
  //useSyncExternalStore maneja la suscripción y el estado de forma nativa e interna
  return React.useSyncExternalStore(subscribe, getSnapshot, () => false);
}
