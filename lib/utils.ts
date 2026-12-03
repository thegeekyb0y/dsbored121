import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge does not know the app's custom type scale, so it treats
 * text-14/text-12 as generic text utilities and drops them when a colour is
 * merged in (e.g. "text-14 text-white"). Register the scale so size and colour
 * can coexist.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "12",
            "14",
            "16",
            "20",
            "32",
            "56",
            "96",
            "150",
            "title",
            "body",
            "label",
            "mono",
            "display-1",
            "display-2",
            "wordmark",
          ],
        },
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
