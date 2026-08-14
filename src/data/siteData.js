export const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/menu', label: 'Menu' },
  { to: '/services', label: 'Services' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/reviews', label: 'Reviews' },
  { to: '/reservation', label: 'Reservation' },
  { to: '/contact', label: 'Contact' },
  { to: '/about', label: 'About Us' },
  { to: '/order', label: 'Order' },
]

export const signatureItems = [
  {
    image: '/images/signature-latte.png',
    badge: 'Bestseller',
    badgeIcon: 'star',
    title: 'Sea Salt Caramel Latte',
    description:
      'Our award-winning rich espresso with smooth micro-foam and a savory-sweet caramel drizzle.',
    price: '$5.50',
  },
  {
    image: '/images/signature-croissant.png',
    badge: 'Fresh Baked',
    badgeIcon: 'flame',
    dark: true,
    title: 'Almond Praline Croissant',
    description:
      'Flaky, buttery layers filled with sweet house-made almond paste and topped with toasted flakes.',
    price: '$4.25',
  },
  {
    image: '/images/coldbrew.png',
    badge: 'Premium',
    badgeIcon: 'crown',
    title: 'Nitro Vanilla Cold Brew',
    description:
      'Slow-steeped for 24 hours and infused with nitrogen for an ultra-creamy, cascading velvet finish.',
    price: '$5.75',
  },
]

export const whyChooseUs = [
  {
    icon: 'sprout',
    title: 'Premium Beans',
    description: 'Sourced from the finest coffee farms.',
  },
  {
    icon: 'coffee',
    title: 'Freshly Brewed',
    description: 'Every cup is prepared fresh for our customers.',
  },
  {
    icon: 'users',
    title: 'Friendly Environment',
    description: 'Comfortable place to work and relax.',
  },
]

export const homeReviews = [
  { name: 'Hen Sopheap', text: 'Best coffee shop in town.', stars: 5 },
  { name: 'Loy Lyza', text: 'Amazing atmosphere and delicious drinks.', stars: 5 },
  { name: 'Lor MengHuy', text: 'Highly recommended for coffee lovers.', stars: 5 },
]

export const stats = [
  { label: 'Years Experience', value: '10+' },
  { label: 'Happy Customers', value: '500+' },
  { label: 'Coffee Varieties', value: '20+' },
  { label: 'Average Rating', value: '4.9★' },
]

export const menuStats = [
  { label: 'Coffee Drinks', value: '20+' },
  { label: 'Desserts', value: '15+' },
  { label: 'Happy Customers', value: '500+' },
  { label: 'Average Rating', value: '4.9★' },
]

export const menuItems = [
  {
    id: 'espresso',
    name: 'Espresso',
    image: '/images/espresso.png',
    description: 'Strong and rich coffee shot made from premium roasted beans.',
    price: '$3.50',
    categories: ['coffee'],
  },
  {
    id: 'latte',
    name: 'Caramel Latte',
    image: '/images/latte.png',
    description: 'Smooth espresso blended with steamed milk and caramel.',
    price: '$4.50',
    categories: ['coffee'],
  },
  {
    id: 'cappuccino',
    name: 'Cappuccino',
    image: '/images/cappuccino.png',
    description: 'Classic Italian coffee topped with creamy milk foam.',
    price: '$4.75',
    categories: ['coffee'],
  },
  {
    id: 'mocha',
    name: 'Mocha',
    image: '/images/mocha.png',
    description: 'Espresso mixed with chocolate and steamed milk.',
    price: '$5.00',
    categories: ['coffee'],
  },
  {
    id: 'americano',
    name: 'Americano',
    image: '/images/americano.png',
    description: 'Espresso diluted with hot water for a smooth flavor.',
    price: '$3.75',
    categories: ['coffee'],
  },
  {
    id: 'coldbrew',
    name: 'Cold Brew',
    image: '/images/coldbrew.png',
    description: 'Slow-steeped coffee served chilled and refreshing.',
    price: '$4.25',
    categories: ['coffee'],
  },
  {
    id: 'green-tea',
    name: 'Green Tea',
    image: '/images/green-tea.png',
    description: 'Fresh organic green tea with natural antioxidants.',
    price: '$3.50',
    categories: ['tea'],
  },
  {
    id: 'signature-latte',
    name: 'Sea Salt Caramel Latte',
    image: '/images/signature-latte.png',
    description: 'Rich espresso with smooth micro-foam and a savory-sweet caramel drizzle.',
    price: '$5.50',
    categories: ['coffee'],
  },
  {
    id: 'essiac-tea',
    name: 'Essiac Tea',
    image: '/images/tea.png',
    description: 'A traditional herbal tea blend, caffeine-free.',
    price: '$1.50',
    categories: ['tea'],
  },
  {
    id: 'signature-croissant',
    name: 'Almond Praline Croissant',
    image: '/images/signature-croissant.png',
    description:
      'Flaky, buttery layers filled with sweet almond paste and topped with toasted flakes.',
    price: '$4.25',
    categories: ['bakery'],
  },
  {
    id: 'croissant',
    name: 'Butter Croissant',
    image: '/images/croissant.png',
    description: 'Freshly baked every morning.',
    price: '$2.50',
    categories: ['bakery'],
  },
  {
    id: 'burger',
    name: 'Beef Burger',
    image: '/images/burger.png',
    description: 'Piled high with all your favorite toppings.',
    price: '$2.50',
    categories: ['desserts'],
  },
]

export const menuCategories = [
  { id: 'all', label: 'All' },
  { id: 'coffee', label: 'Coffee' },
  { id: 'tea', label: 'Tea' },
  { id: 'desserts', label: 'Desserts' },
  { id: 'bakery', label: 'Bakery' },
]

export const beanOrigins = [
  {
    flag: '🇧🇷',
    country: 'Brazil',
    image: '/images/brazil-beans.png',
    description: 'Rich and nutty flavor profile.',
  },
  {
    flag: '🇨🇴',
    country: 'Colombia',
    image: '/images/colombia-beans.png',
    description: 'Balanced sweetness and aroma.',
  },
  {
    flag: '🇪🇹',
    country: 'Ethiopia',
    image: '/images/ethiopia-beans.png',
    description: 'Fruity and floral tasting notes.',
  },
]

export const openingHours = [
  { day: 'Monday - Friday', hours: '7:00 AM - 9:00 PM' },
  { day: 'Saturday', hours: '8:00 AM - 10:00 PM' },
  { day: 'Sunday', hours: '8:00 AM - 8:00 PM' },
]

export const galleryItems = [
  {
    image: '/images/Espresso_extraction.png',
    alt: 'Espresso extraction',
    icon: 'coffee',
    title: 'The Perfect Pour',
    caption: 'Precision micro-extracted shots',
    tags: ['coffee'],
  },
  {
    image: '/images/Cozy_seating.png',
    alt: 'Cozy seating area',
    icon: 'sofa',
    title: 'Cozy Nooks',
    caption: 'Your home away from home',
    tags: ['space'],
  },
  {
    image: '/images/Barista_creating.png',
    alt: 'Barista pouring latte art',
    icon: 'heart',
    title: 'Barista Craft',
    caption: 'Hand-poured with passion',
    tags: ['coffee'],
  },
  {
    image: '/images/Fresh_croissants.png',
    alt: 'Fresh croissants on trays',
    icon: 'wheat',
    title: 'Morning Bake',
    caption: 'Oven-fresh artisan treats',
    tags: ['treats'],
  },
  {
    image: '/images/V60_Pour.png',
    alt: 'V60 pour-over process',
    icon: 'droplet',
    title: 'Slow Drip Brew',
    caption: 'Highlighting single-origin profiles',
    tags: ['coffee'],
  },
  {
    image: '/images/People_gathering.png',
    alt: 'People gathering over coffee',
    icon: 'users',
    title: 'Artisan Community',
    caption: 'Where good conversations spark',
    tags: ['space'],
  },
]

export const galleryFilters = [
  { id: 'all', label: 'All Photos' },
  { id: 'coffee', label: 'Coffee Craft' },
  { id: 'space', label: 'Our Space' },
  { id: 'treats', label: 'Sweet Treats' },
]

export const fullReviews = [
  {
    name: 'Heang Sokun',
    stars: 5,
    text: 'The Caramel Latte here is unmatched! Incredible atmosphere and super friendly staff.',
  },
  {
    name: 'Vuth Vathnak Vornt',
    stars: 4.5,
    text: 'Great place to get some work done. The croissants are baked perfectly fresh every single morning.',
  },
  {
    name: 'Heng Liden',
    stars: 5,
    text: 'Love the origin selection. You can truly taste the fruity and floral profile of their Ethiopian roast.',
  },
]

export const contactInfo = {
  address: 'Siem Reap, Cambodia',
  mapUrl: 'https://maps.app.goo.gl/x3NzJwaqXaHZfoUg8',
  email: 'info@artisanroast.com',
  phone: '+855 12 345 678',
  facebook: 'https://www.facebook.com/share/18wjtXSMhh/',
  telegram: 'https://t.me/mrkun629',
  instagram: 'https://www.instagram.com/kkun783?igsh=MTY3a2cyZnFwZHlxdw==',
}
