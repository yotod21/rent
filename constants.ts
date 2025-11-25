
import { House, Car, Tenant, Booking, Payment, Review } from './types';

export const MOCK_HOUSES: House[] = [
  {
    id: 'h1',
    title: 'Luxury Ocean Villa',
    location: 'Malibu, CA',
    price: 15000,
    imageUrl: 'https://placehold.co/800x600/e2e8f0/475569?text=House:+Luxury+Ocean+Villa',
    status: 'available',
    bedrooms: 5,
    bathrooms: 4,
    size: 4500,
    description: 'Stunning oceanfront villa with private beach access, infinity pool, and modern amenities.',
    amenities: ['Pool', 'Ocean View', 'Smart Home', 'Garage'],
    rating: 4.8,
    reviewCount: 12
  },
  {
    id: 'h2',
    title: 'Downtown Loft',
    location: 'New York, NY',
    price: 4500,
    imageUrl: 'https://placehold.co/800x600/e2e8f0/475569?text=House:+Downtown+Loft',
    status: 'rented',
    bedrooms: 2,
    bathrooms: 2,
    size: 1200,
    description: 'Spacious industrial-style loft in the heart of Manhattan.',
    amenities: ['Gym', 'Doorman', 'Rooftop'],
    rating: 4.5,
    reviewCount: 8
  },
  {
    id: 'h3',
    title: 'Cozy Mountain Cabin',
    location: 'Aspen, CO',
    price: 3000,
    imageUrl: 'https://placehold.co/800x600/e2e8f0/475569?text=House:+Mountain+Cabin',
    status: 'available',
    bedrooms: 3,
    bathrooms: 2,
    size: 1800,
    description: 'Perfect winter getaway with fireplace and scenic mountain views.',
    amenities: ['Fireplace', 'Hot Tub', 'Hiking Trails'],
    rating: 4.9,
    reviewCount: 15
  },
  {
    id: 'h4',
    title: 'Modern Suburban Home',
    location: 'Austin, TX',
    price: 2800,
    imageUrl: 'https://placehold.co/800x600/e2e8f0/475569?text=House:+Suburban+Home',
    status: 'maintenance',
    bedrooms: 4,
    bathrooms: 3,
    size: 2500,
    description: 'Family-friendly home with a large backyard and modern kitchen.',
    amenities: ['Garden', 'Garage', 'Near Schools'],
    rating: 4.2,
    reviewCount: 5
  },
];

export const MOCK_CARS: Car[] = [
  {
    id: 'c1',
    brand: 'Tesla',
    model: 'Model S Plaid',
    price: 250,
    imageUrl: 'https://placehold.co/800x600/e2e8f0/475569?text=Car:+Tesla+Model+S',
    status: 'available',
    year: 2023,
    transmission: 'Automatic',
    fuelType: 'Electric',
    seats: 5,
    description: 'Experience the future of driving with extreme acceleration and autopilot capabilities.',
    rating: 4.7,
    reviewCount: 10
  },
  {
    id: 'c2',
    brand: 'BMW',
    model: 'M4 Competition',
    price: 300,
    imageUrl: 'https://placehold.co/800x600/e2e8f0/475569?text=Car:+BMW+M4',
    status: 'rented',
    year: 2022,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seats: 4,
    description: 'High-performance sports coupe with aggressive styling and precision handling.',
    rating: 4.9,
    reviewCount: 22
  },
  {
    id: 'c3',
    brand: 'Mercedes',
    model: 'G-Wagon',
    price: 450,
    imageUrl: 'https://placehold.co/800x600/e2e8f0/475569?text=Car:+Mercedes+G-Wagon',
    status: 'available',
    year: 2021,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seats: 5,
    description: 'Iconic luxury SUV combining off-road capability with first-class comfort.',
    rating: 4.6,
    reviewCount: 14
  },
];

export const MOCK_TENANTS: Tenant[] = [
  {
    id: 't1',
    fullName: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+1 555-0123',
    status: 'active',
  },
  {
    id: 't2',
    fullName: 'Jane Smith',
    email: 'jane.smith@example.com',
    phone: '+1 555-0456',
    status: 'active',
  },
  {
    id: 't3',
    fullName: 'Robert Johnson',
    email: 'robert.j@example.com',
    phone: '+1 555-0789',
    status: 'inactive',
  },
];

export const MOCK_BOOKINGS: Booking[] = [
  {
    id: 'b1',
    tenantId: 't1',
    tenantName: 'John Doe',
    itemType: 'house',
    itemId: 'h2',
    itemName: 'Downtown Loft',
    startDate: '2023-10-01',
    endDate: '2023-12-01',
    totalPrice: 9000,
    status: 'confirmed',
  },
  {
    id: 'b2',
    tenantId: 't2',
    tenantName: 'Jane Smith',
    itemType: 'car',
    itemId: 'c2',
    itemName: 'BMW M4 Competition',
    startDate: '2023-11-15',
    endDate: '2023-11-20',
    totalPrice: 1500,
    status: 'completed',
  },
];

export const MOCK_PAYMENTS: Payment[] = [
  {
    id: 'p1',
    bookingId: 'b1',
    tenantName: 'John Doe',
    amount: 4500,
    date: '2023-10-01',
    status: 'paid',
    method: 'Bank Transfer',
  },
  {
    id: 'p2',
    bookingId: 'b2',
    tenantName: 'Jane Smith',
    amount: 1500,
    date: '2023-11-15',
    status: 'paid',
    method: 'Credit Card',
  },
];

export const MOCK_REVIEWS: Review[] = [
  {
    id: 'r1',
    bookingId: 'b_old_1',
    itemId: 'h1',
    itemType: 'house',
    reviewerName: 'Alice Cooper',
    rating: 5,
    comment: 'Absolutely stunning views! The amenities were top notch.',
    date: '2023-08-15'
  },
  {
    id: 'r2',
    bookingId: 'b_old_2',
    itemId: 'c2',
    itemType: 'car',
    reviewerName: 'Bob Dylan',
    rating: 4,
    comment: 'Great car, very fast. Pickup was a bit slow though.',
    date: '2023-09-10'
  }
];
