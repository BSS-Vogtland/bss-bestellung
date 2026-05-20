export const SITE_CONFIG = {
  brand: {
    name: "BSS-Bestellung.de",
    legalEntityName: "BÜROTECHNIK SCHWALM UND STAFFE",
    owner: "Heike Leopold",
    legalForm: "Einzelunternehmen",
    tagline: "Alles für Büro & Schule",
    cityRegion: "Reichenbach / Vogtland",
  },

  address: {
    street: "Zwickauer Str. 167",
    postalCode: "08468",
    city: "Reichenbach",
    country: "Deutschland",
  },

  contact: {
    phoneDisplay: "03765 / 16175",
    phoneNumber: "49376516175",
    phoneSecondaryDisplay: "03765 / 69808",
    phoneSecondaryNumber: "49376569808",
    faxDisplay: "03765 / 392146",
    email: "bueroschwalmundstaffe@web.de",
  },

  legal: {
    vatId: "DE257963936",
    responsiblePerson: "Heike Leopold",
    disputeNotice:
      "Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.",
  },

  customerPortal: {
    url: "https://www.bss-bestellung.de",
  },

  requests: {
    individualOrderRecipient: "bueroschwalmundstaffe@web.de",
  },

  privacy: {
    dataProtectionContact: "bueroschwalmundstaffe@web.de",
    hostingProvider: "Vercel Inc.",
    databaseProvider: "Supabase",
    aiProvider: "OpenAI",
    mailProvider: "IONOS",
    analyticsTools: "Aktuell keine Marketing-Cookies und kein Google Analytics",
  },
};

export function getPhoneHref() {
  return `tel:+${SITE_CONFIG.contact.phoneNumber}`;
}

export function getSecondaryPhoneHref() {
  return `tel:+${SITE_CONFIG.contact.phoneSecondaryNumber}`;
}

export function getWhatsappHref() {
  return `https://wa.me/${SITE_CONFIG.contact.phoneNumber}`;
}

export function getPrimaryMailtoHref(subject?: string) {
  if (!subject) {
    return `mailto:${SITE_CONFIG.contact.email}`;
  }

  return `mailto:${SITE_CONFIG.contact.email}?subject=${encodeURIComponent(
    subject
  )}`;
}

export function getFullAddressLine() {
  return `${SITE_CONFIG.address.street}, ${SITE_CONFIG.address.postalCode} ${SITE_CONFIG.address.city}, ${SITE_CONFIG.address.country}`;
}