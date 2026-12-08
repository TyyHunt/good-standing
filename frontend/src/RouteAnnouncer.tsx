import { useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

const APP_NAME = "Good Standing";

export function RouteAnnouncer() {
  const pathname = useRouterState({
    select: (state) => (state.status === "idle" ? state.resolvedLocation?.pathname : undefined),
  });
  const previous = useRef<string | undefined>(undefined);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!pathname) {
      return;
    }
    const heading = document.querySelector("h1");
    const title = heading?.textContent ?? "";
    document.title = title && title !== APP_NAME ? `${title} | ${APP_NAME}` : APP_NAME;

    const page = `${pathname} ${title}`;
    const isFirstPage = previous.current === undefined;
    if (previous.current === page) {
      return;
    }
    previous.current = page;
    if (isFirstPage || !heading) {
      return;
    }
    heading.tabIndex = -1;
    heading.focus();
    setMessage(title);
  }, [pathname]);

  return (
    <p aria-live="polite" className="sr-only" data-testid="route-announcer">
      {message}
    </p>
  );
}
