import { useEffect } from "react";

const JOTFORM_EMBED_SRC =
  "https://cdn.jotfor.ms/agent/embedjs/01a1e7236d087000830b317e0c78d789a7fa/embed.js";
const MARIANE_AVATAR_SRC = "/mariane-avatar.jpg";

function enhanceAvatarInRoot(root: ParentNode) {
  const images = root.querySelectorAll<HTMLImageElement>("img");
  images.forEach((img) => {
    if (img.dataset.tcAvatarEnhanced === "true") return;
    // Only upgrade avatar images (skip small UI icons/SVGs)
    if (img.src && !img.src.endsWith(".svg")) {
      img.src = MARIANE_AVATAR_SRC;
      img.style.objectFit = "cover";
      img.style.objectPosition = "center 20%";
      img.dataset.tcAvatarEnhanced = "true";
    }
  });
}

/**
 * Loads the official Jotform AI Agent embed script on the client (excluding admin routes)
 * and upgrades any host-accessible avatar image to the crisp headshot crop.
 */
export function JotformChatWidget() {
  useEffect(() => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[src="${JOTFORM_EMBED_SRC}"]`
    );

    if (!existingScript) {
      const script = document.createElement("script");
      script.src = JOTFORM_EMBED_SRC;
      script.async = true;
      document.body.appendChild(script);
    }

    const observer = new MutationObserver(() => {
      const container = document.querySelector('[id^="JotformAgent-"]');
      if (!container) return;
      enhanceAvatarInRoot(container);
      if (container.shadowRoot) {
        enhanceAvatarInRoot(container.shadowRoot);
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });

    return () => observer.disconnect();
  }, []);

  return null;
}
