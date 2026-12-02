export type Drink = {
  id: string;
  name: string;
  price: number;
  description: string;
  imageUrl: string;
};

export const drinks: Drink[] = [
  {
    id: '1',
    name: 'Latte',
    price: 4.0,
    description:
      'Espresso with lots of steamed milk and a thin layer of foam. Smooth and mild.',
    imageUrl:
      'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=900&q=80',
  },
  {
    id: '2',
    name: 'Cappuccino',
    price: 4.5,
    description:
      'Equal parts espresso, steamed milk and thick milk foam. Stronger than a latte.',
    imageUrl:
      'https://images.unsplash.com/photo-1534778101976-62847782c213?w=900&q=80',
  },
  {
    id: '3',
    name: 'Iced Mocha',
    price: 5.0,
    description:
      'Espresso, chocolate and cold milk poured over ice. Sweet and refreshing.',
    imageUrl:
      'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=900&q=80',
  },
  {
    id: '4',
    name: 'Cold Brew',
    price: 4.0,
    description:
      'Coffee soaked in cold water for 12 hours. Smooth, less bitter, served over ice.',
    imageUrl:
      'https://images.unsplash.com/photo-1461988091159-192b6df7054f?w=900&q=80',
  },
];
