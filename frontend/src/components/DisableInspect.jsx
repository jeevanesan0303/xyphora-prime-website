import { useEffect } from "react";

export default function DisableInspect() {
  useEffect(() => {
    // Apply only to production builds.
    if (!import.meta.env.PROD) return;

    const blockContextMenu = (event) => {
      event.preventDefault();
    };

    const blockShortcuts = (event) => {
      const key = event.key.toLowerCase();
      const modifier = event.ctrlKey || event.metaKey;

      const blocked =
        key === "f12" ||
        (modifier &&
          event.shiftKey &&
          ["i", "j", "c"].includes(key)) ||
        (event.metaKey &&
          event.altKey &&
          ["i", "j", "c"].includes(key)) ||
        (modifier && key === "u");

      if (blocked) {
        event.preventDefault();
      }
    };

    document.addEventListener(
      "contextmenu",
      blockContextMenu
    );

    document.addEventListener(
      "keydown",
      blockShortcuts,
      true
    );

    return () => {
      document.removeEventListener(
        "contextmenu",
        blockContextMenu
      );

      document.removeEventListener(
        "keydown",
        blockShortcuts,
        true
      );
    };
  }, []);

  return null;
}
