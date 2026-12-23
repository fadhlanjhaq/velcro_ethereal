import type { Dictionary } from "./id";

/**
 * English dictionary. Bertipe `Dictionary` (dari id.ts): key yang kurang atau
 * berlebih di sini = error TypeScript. Gaya: brand clothing premium, bukan
 * terjemahan harfiah.
 */
export const en: Dictionary = {
  common: {
    items: (count: number) => `${count} ${count === 1 ? "item" : "items"}`,
    orderNumber: "Order Number",
    etdDays: (min: number, max: number) =>
      min === max
        ? `${min} ${min === 1 ? "day" : "days"}`
        : `${min}–${max} days`,
    etdUnavailable: "Estimate unavailable",
    tryAgain: "Try again",
  },

  meta: {
    siteDescription:
      "Velcro Ethereal — heritage jackets adorned with artisanal embroidery. A legacy made to endure.",
    cartTitle: "Velcro Ethereal — Cart",
    checkoutTitle: "Velcro Ethereal — Checkout",
    paymentTitle: "Velcro Ethereal — Payment",
    successTitle: "Velcro Ethereal — Order Confirmed",
    shopTitle: "Velcro Ethereal — Collection",
    shopDescription:
      "The complete Heritage Collection — jackets adorned with artisanal embroidery.",
    categoryNotFoundTitle: "Category Not Found — Velcro Ethereal",
    categoryDescription: (name: string) =>
      `The ${name} collection by Velcro Ethereal.`,
    productNotFoundTitle: "Product Not Found — Velcro Ethereal",
    shopClosedTitle: "Velcro Ethereal — Shop Coming Soon",
    shopClosedDescription: "The Velcro Ethereal shop is coming soon.",
    contactTitle: "Velcro Ethereal — Contact",
    contactDescription:
      "Get in touch with Velcro Ethereal — WhatsApp, email, and our official channels.",
  },

  header: {
    contact: "Contact",
    cart: (count: number) =>
      count > 0 ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart",
    shopClosedLabel: "Shop coming soon",
    shopClosedTitle: "Coming Soon",
    shopClosedMessage: "Our shop is being prepared. Coming soon.",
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

  footer: {
    tagline: "Hand-embroidered garments — a legacy stitched to outlast the seasons.",
    instagramLabel: "Velcro Ethereal on Instagram (opens in a new tab)",
    collectionsHeading: "Collections",
    aboutHeading: "About",
    philosophy: "Our Philosophy",
    newsletterHeading: "Limited Release Updates",
    newsletterThanks: "Thank you! We'll let you know when our next release arrives.",
    emailLabel: "Email address",
    emailPlaceholder: "you@email.com",
    submit: "Subscribe",
    numbered: "Every piece individually numbered.",
  },

  whatsapp: {
    floatingLabel: "Contact us on WhatsApp (opens in a new tab)",
  },

  shopClosed: {
    eyebrow: "Coming Soon",
    heading: "Our shop is being crafted.",
    body: "We're putting the finishing touches on a secure, seamless checkout. In the meantime, explore the collection or get in touch for more information.",
    backHome: "Back to Home",
    contactUs: "Contact Us",
  },

  contact: {
    eyebrow: "Contact",
    heading: "Let's talk.",
    intro:
      "Questions about the collection, bespoke orders, or collaborations — we'd love to hear from you.",
    address: "Address",
    viewMap: "View on Google Maps",
    email: "Email",
    phone: "Phone",
    chatWhatsapp: "Chat on WhatsApp",
    channels: "Official Channels",
  },

  shop: {
    eyebrow: "Collection",
    description:
      "Jackets adorned with artisanal embroidery — every motif produced in limited numbers.",
    filterLabel: "Filter by category",
    filterAll: "All",
    photoComingSoon: "Photo coming soon",
  },

  product: {
    backToCollection: "Back to Collection",
    galleryLabel: (name: string) => `${name} photo gallery`,
    lightboxLabel: (name: string) => `${name} photos`,
    slideLabel: (index: number, total: number) => `${index} of ${total}`,
    photoAlt: (name: string, index: number) => `${name} — photo ${index}`,
    enlargePhoto: (index: number) => `Enlarge photo ${index}`,
    showPhoto: (index: number) => `Show photo ${index}`,
    previousPhoto: "Previous photo",
    nextPhoto: "Next photo",
    closeLightbox: "Close",
  },

  purchase: {
    size: "Size",
    soldOutTitle: "Sold out",
    stockTitle: (stock: number) => `${stock} in stock`,
    allSizesSoldOut: "All sizes are currently sold out.",
    soldOut: "Sold Out",
    addToCart: "Add to Cart",
    add: "Add",
    selectSizeFirst: "Please select a size.",
    addedToCart: "✓ Added to your cart.",
    added: "✓ Added",
    viewCart: "View cart →",
    viewDetails: "View product details →",
    viewProduct: "View Product",
  },

  home: {
    collectionEyebrow: "Collection",
    viewFullCollection: "View the Full Collection",
    stageLabel: "Featured pieces",
    previousProduct: "Previous product",
    nextProduct: "Next product",
    selectionHeading: "Your Selection",
    selectionEmpty: "Nothing selected yet. Choose a size, then tap Add.",
    removeItem: (name: string, size: string) => `Remove ${name}, size ${size}`,
    showLess: "Show less",
    moreItems: (count: number) => `+${count} more`,
    subtotal: "Subtotal",
    checkout: (count: number) => `Checkout (${count})`,
    craftMoodAlt: "The mood of the Velcro Ethereal collection",
    craftTextureAlt: "Close-up of the knit texture",
  },

  cart: {
    title: "Cart",
    empty: "Your cart is empty.",
    explore: "Explore the Collection",
    size: (size: string) => `Size ${size}`,
    decrease: "Decrease quantity",
    increase: "Increase quantity",
    remove: "Remove",
    subtotal: (items: string) => `Subtotal (${items})`,
    shippingNote: "Shipping is calculated at the next step.",
    checkout: "Checkout",
    notSaved:
      "Your cart isn't saved and will be cleared if you refresh the page.",
  },

  checkout: {
    title: "Checkout",
    empty: "There's nothing to check out yet.",
    shippingAddress: "Shipping Address",
    recipientName: "Recipient Name",
    recipientNamePlaceholder: "Enter your full name",
    email: "Email",
    emailPlaceholder: "name@domain.com",
    phone: "Phone Number",
    phonePlaceholder: "+62 8...",
    area: "Destination Area",
    areaPlaceholder: "Type a district, city, or postal code",
    areaPostalCode: (code: string) => `Postal code ${code}`,
    areaMinChars: (min: number) => `Type at least ${min} characters to search.`,
    areaChoose: "Select an area from the list.",
    areaSearching: "Searching areas…",
    areaNotFound: "No areas found. Try a different search.",
    areaResultsLabel: "Area search results",
    addressDetail: "Street Address",
    addressDetailPlaceholder: "Street name, house number, RT/RW, landmark",
    courierNote: "Note for the Courier (optional)",
    courierNotePlaceholder: "E.g. leave with security, black gate",
    shippingMethod: "Shipping Method",
    servicesAvailable: (count: number) =>
      `${count} ${count === 1 ? "Service" : "Services"} Available`,
    etdNote: "Delivery estimates start once the parcel is handed to the courier.",
    selectAreaFirst: "Select a destination area to see shipping options.",
    loadingOptions: "Loading shipping options",
    noServices: "No shipping services are available for this area yet.",
    courierOptions: "Shipping courier options",
    cheapest: "Cheapest",
    fastest: "Fastest",
    orderSummary: "Order Summary",
    secureEncryption: "Secure 256-bit Encryption",
    authenticity: "100% Authenticity Guarantee",
    total: "Total",
    viewSummary: (items: string) => `View summary (${items})`,
    closeSummary: "Close summary",
    packagingNote:
      "Every piece arrives in an exclusive premium box with a protective dust bag and a serial-numbered certificate of authenticity.",
    subtotal: (items: string) => `Subtotal (${items})`,
    shippingCost: "Shipping",
    serviceFee: "Service fee",
    insurance: "Shipping insurance",
    totalDue: "Total Due",
    hintSelectService: "Select a shipping service",
    hintSelectArea: "Select a destination area",
    loadingRates: "Loading shipping rates…",
    processing: "Processing…",
    continueToPayment: "Continue to Payment",
    addInsurance: "Add shipping insurance",
    insuranceSelectService: "Select a shipping service to see the insurance fee.",
    insuranceUnavailable: "Not available for this service",
    insuranceCoverage: (amount: string) =>
      `Coverage value ${amount}. Claims are subject to the courier's policy.`,
    fieldErrors: {
      nameRequired: "Please enter the recipient's name.",
      emailRequired: "Please enter your email.",
      emailInvalid: "Please enter a valid email address.",
      phoneRequired: "Please enter your phone number.",
      areaRequired: "Please select a destination area from the list.",
      addressRequired: "Please enter your street address.",
    },
    errors: {
      generic: "Something went wrong. Please try again in a moment.",
      tooManyRequests: "Too many requests. Please wait a moment and try again.",
      areaSearchFailed: (status?: number) =>
        status
          ? `We couldn't search areas (HTTP ${status}).`
          : "We couldn't search areas.",
      ratesFailed: (status?: number) =>
        status
          ? `We couldn't load shipping rates (HTTP ${status}).`
          : "We couldn't load shipping rates.",
      orderFailed: (status: number) =>
        `We couldn't place your order (HTTP ${status}).`,
    },
  },

  payment: {
    title: "Payment",
    noSession: "Payment session not found. Please start again from checkout.",
    toCheckout: "Go to Checkout",
    configMissing: (envName: string) =>
      `Payment configuration is incomplete: ${envName} is not set. Please contact the store.`,
    totalDue: "Total due",
    preparing: "Preparing your payment…",
    windowOpen:
      "The Midtrans payment window is open. Please complete your payment there.",
    reopenPrompt: "Window didn't appear? Open it again",
    notCompleted: "Your payment hasn't been completed.",
    reopen: "Open again",
    backToCart: "← Back to cart",
    errors: {
      paymentFailed: "Your payment couldn't be processed.",
      scriptFailed:
        "We couldn't load the payment module. Check your connection and try again.",
      generic: "Something went wrong with your payment.",
    },
  },

  success: {
    paidTitle: "Order Confirmed",
    paidBody: "Thank you. We've received your order and are preparing it with care.",
    pendingTitle: "Awaiting Payment",
    pendingBody:
      "Your order has been placed. Please complete your payment as instructed before the deadline — we'll begin processing once it's received.",
    keepOrderNumber:
      "Please keep this order number. Your payment status updates automatically once Midtrans confirms the transaction.",
    continuePayment: "Continue Payment",
    continuePaymentHint:
      "Use this button to view your payment instructions again until the payment deadline passes.",
    continueShopping: "Continue Shopping",
  },
};
