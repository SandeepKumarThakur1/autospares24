// Content for information pages. Replace with client-approved text.
export interface InfoPage {
  slug: string;
  title: string;
  intro: string;
  sections: { heading: string; body: string[] }[];
}

export const infoPages: InfoPage[] = [
  {
    slug: "about",
    title: "About us",
    intro: "Auto Spares 24 connects drivers and workshops with professional dismantlers and parts sellers — open 24 hours a day at autospares24.com.",
    sections: [
      { heading: "What we do", body: ["We list used, new and refurbished car parts from verified sellers. Every part is linked to the exact vehicle variants it fits, so you see only parts that match your car."] },
      { heading: "Why buy here", body: ["Structured compatibility instead of guesswork.", "Verified sellers with ratings from real buyers.", "Secure payments and buyer protection on every order.", "14-day returns."] },
    ],
  },
  {
    slug: "contacts",
    title: "Contacts",
    intro: "Our support team answers on working days, usually within a few hours.",
    sections: [
      { heading: "Customer support", body: ["Email: support@autospares24.com", "Phone: — (to be provided)", "Online orders: 24/7 · Support: Monday–Friday, 9:00–18:00"] },
      { heading: "Company details", body: ["Company name: — (to be provided)", "Registration number: —", "VAT number: —", "Correspondence address: — (this is not a return address; returns are sent directly to sellers)"] },
    ],
  },
  {
    slug: "delivery",
    title: "Delivery",
    intro: "Parts are shipped directly by the seller with tracked delivery.",
    sections: [
      { heading: "Delivery options", body: ["Standard courier — 3–5 working days — €9.90 per seller.", "Express courier — 1–2 working days — €19.90 per seller.", "Parcel locker — 3–6 working days — €5.90 per seller."] },
      { heading: "Large parts", body: ["Engines, gearboxes, bumpers and doors may need freight delivery. The seller will confirm the delivery price before dispatch."] },
    ],
  },
  {
    slug: "payment",
    title: "Payment",
    intro: "Pay securely by card or bank transfer.",
    sections: [
      { heading: "How payment works", body: ["Your payment is processed by a certified payment provider. We never see or store your card details.", "Your order is confirmed only after the payment provider confirms the payment."] },
      { heading: "Service fee", body: ["A small service fee (2.5%, minimum €1.50) covers buyer protection and secure payment processing."] },
    ],
  },
  {
    slug: "returns-warranty",
    title: "Returns & warranty",
    intro: "Changed your mind or the part doesn’t fit? You can return it within 14 days.",
    sections: [
      { heading: "14-day returns", body: ["Request a return from your order page within 14 days of delivery.", "The part must be returned in the same condition, with seller markings intact.", "Refunds are issued after the seller receives and checks the part."] },
      { heading: "Warranty", body: ["Some sellers offer an additional warranty — it is shown on the product page.", "Electrical parts must be installed by a qualified mechanic for the warranty to apply."] },
    ],
  },
  {
    slug: "faq",
    title: "Frequently asked questions",
    intro: "Quick answers to the most common questions.",
    sections: [
      { heading: "How do I know a part fits my car?", body: ["Select your vehicle at the top of the page. Parts confirmed for your exact variant show a green “Fits your vehicle” label. You can also compare the OEM number with your old part."] },
      { heading: "Can I buy without an account?", body: ["Guest checkout is planned. Creating an account lets you track orders and returns."] },
      { heading: "Who ships the part?", body: ["The seller ships directly to you. If you order from several sellers, you will receive separate parcels."] },
    ],
  },
  {
    slug: "terms",
    title: "Terms & conditions",
    intro: "Placeholder — the final terms will be provided by the client’s legal adviser.",
    sections: [{ heading: "Status", body: ["This page is a placeholder and must be replaced with approved legal text before launch."] }],
  },
  {
    slug: "privacy",
    title: "Privacy policy",
    intro: "Placeholder — the final privacy policy will be provided by the client’s legal adviser.",
    sections: [{ heading: "Status", body: ["This page is a placeholder and must be replaced with approved legal text before launch."] }],
  },
];
