export const footerGroups = [
  {
    label: "Marketplace",
    links: [
      { slug: "buyer-guidelines", title: "Buyer Guidelines" },
      { slug: "seller-guidelines", title: "Seller Guidelines" },
      { slug: "prohibited-items", title: "Prohibited Items" },
    ],
  },
  {
    label: "Support",
    links: [
      { slug: "buyer-faq", title: "Buyer FAQ" },
      { slug: "seller-faq", title: "Seller FAQ" },
      { slug: "help-centre", title: "Help Centre" },
      { slug: "contact-us", title: "Contact Us" },
    ],
  },
  {
    label: "Legal",
    links: [
      { slug: "terms-of-service", title: "Terms of Service" },
      { slug: "privacy-policy", title: "Privacy Policy" },
    ],
  },
] as const;

export const footerLinks = footerGroups.flatMap(({ links }) => [...links]);
