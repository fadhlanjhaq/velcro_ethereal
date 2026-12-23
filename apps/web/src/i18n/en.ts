import type { Dictionary } from "./id";

/**
 * English dictionary. Bertipe `Dictionary` (dari id.ts): key yang kurang atau
 * berlebih di sini = error TypeScript.
 */
export const en: Dictionary = {
  header: {
    contact: "Contact",
    cart: (count: number) =>
      count > 0 ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart",
    shopClosedLabel: "Shop under development",
    shopClosedTitle: "Coming Soon",
    shopClosedMessage: "Our shop is under development. Coming soon.",
    openMenu: "Open menu",
    closeMenu: "Close menu",
  },
  collections: {
    label: "Collections",
    openCategories: "Open Collections categories",
    closeCategories: "Close Collections categories",
  },
  localeSwitcher: {
    label: "Choose language",
  },
};
