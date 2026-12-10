export type Offer = {
  id: string;
  title: string;
  description: string;
};

export const offers: Offer[] = [
  { id: '1', title: 'Monday Latte Deal', description: 'Any size latte for $3 every Monday.' },
  { id: '2', title: 'Buy 5, Get 1 Free', description: 'Your 6th coffee is on us.' },
  { id: '3', title: 'Iced Happy Hour', description: '20% off iced drinks from 2pm to 4pm.' },
];
