"use client";

import { useEffect } from "react";

const message = "Bạn có thay đổi chưa lưu. Rời trang và bỏ các thay đổi này?";

export function useUnsavedChanges(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    let navigationConfirmed = false;
    const pageUrl = window.location.href;
    const guardKey = "__lumoraUnsavedGuard";
    window.history.pushState(
      { ...window.history.state, [guardKey]: true },
      "",
      pageUrl,
    );
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (navigationConfirmed) return;
      event.preventDefault();
      event.returnValue = "";
    };
    const interceptLinks = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest<HTMLAnchorElement>("a[href]");
      if (
        !anchor ||
        anchor.origin !== window.location.origin ||
        anchor.pathname === window.location.pathname
      )
        return;
      event.preventDefault();
      event.stopPropagation();
      if (window.confirm(message)) {
        navigationConfirmed = true;
        window.location.assign(anchor.href);
      }
    };
    const interceptBack = () => {
      if (navigationConfirmed || window.history.state?.[guardKey]) return;
      if (window.confirm(message)) {
        navigationConfirmed = true;
        window.history.back();
      } else {
        window.history.pushState(
          { ...window.history.state, [guardKey]: true },
          "",
          pageUrl,
        );
      }
    };
    window.addEventListener("beforeunload", beforeUnload);
    window.addEventListener("popstate", interceptBack);
    document.addEventListener("click", interceptLinks, true);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      window.removeEventListener("popstate", interceptBack);
      document.removeEventListener("click", interceptLinks, true);
      if (
        window.history.state?.[guardKey] &&
        window.location.href === pageUrl
      ) {
        const state = { ...window.history.state };
        delete state[guardKey];
        window.history.replaceState(state, "", pageUrl);
      }
    };
  }, [dirty]);

  return () => !dirty || window.confirm(message);
}
