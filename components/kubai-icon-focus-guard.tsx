"use client";

import { useEffect } from "react";

/**
 * kubai-icons attaches focus listeners to the SVG itself so its hover/focus
 * animation can run. Chromium treats an SVG with those listeners as focusable,
 * which puts every decorative icon in the Tab order.
 *
 * Keep the animation, remove the tab stop: mark aria-hidden icons as
 * programmatically focusable only, including icons mounted later in portals.
 */
const ICON_SELECTOR = 'svg.kubai-icon[aria-hidden="true"]:not([tabindex])';

export function KubaiIconFocusGuard() {
  useEffect(() => {
    const apply = (root: ParentNode) => {
      root.querySelectorAll<SVGElement>(ICON_SELECTOR).forEach((icon) => {
        icon.setAttribute("tabindex", "-1");
      });
    };

    apply(document);

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach((node) => {
          if (!(node instanceof Element)) return;
          if (node.matches(ICON_SELECTOR)) {
            node.setAttribute("tabindex", "-1");
          }
          apply(node);
        });
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  return null;
}
