const city = 'Chennai';
const phoneDisplay = '+91 98413 12617';

export const business = {
  name: 'Sri Sai Electricals',
  city,
  founded: 1999,
  founder: 'V.P. Rajendra Pandian',
  partnerLabel: 'Havells Authorised Partner',
  contact: {
    phone: phoneDisplay.replaceAll(' ', ''),
    phoneDisplay,
    email: 'raju.srisaielectricals@gmail.com',
    directions: 'https://www.google.com/maps/search/?api=1&query=Sri+Sai+Electricals%2C+1%2F1+Venkatesa+Agraharam+Road%2C+Mylapore%2C+Chennai+600004',
    address: {
      streetAddress: 'No. 1/1, Venkatesa Agraharam Rd',
      neighborhood: 'Mylapore',
      addressLocality: city,
      postalCode: '600004',
      addressRegion: 'Tamil Nadu',
      country: 'India',
      addressCountry: 'IN',
    },
  },
} as const;

export const navigation = [
  { label: 'Our story', href: '/about/' },
  { label: 'Expertise', href: '/expertise/' },
  { label: 'For business', href: '/business/' },
  { label: 'Contact', href: '/contact/' },
] as const;

export const publicRoutes = ['/', ...navigation.map(({ href }) => href)];

export const contactLinks = {
  phone: `tel:${business.contact.phone}`,
  email: `mailto:${business.contact.email}`,
  directions: business.contact.directions,
} as const;
