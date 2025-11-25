
import { MOCK_HOUSES, MOCK_CARS, MOCK_TENANTS, MOCK_BOOKINGS, MOCK_PAYMENTS, MOCK_REVIEWS } from '../constants';
import { House, Car, Tenant, Booking, Payment, Review } from '../types';

// Simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

class MockApiService {
  async login(username: string, password: string): Promise<{ token: string; user: { name: string } }> {
    await delay(800);
    if (username === 'admin' && password === '1234') {
      return {
        token: 'mock-jwt-token-admin',
        user: { name: 'Admin User' },
      };
    }
    throw new Error('Invalid credentials');
  }

  async loginCustomer(email: string, password: string): Promise<{ token: string; user: Tenant }> {
    await delay(800);
    // For demo purposes, we'll allow any email that exists in MOCK_TENANTS, 
    // or a specific demo user if they don't exist yet.
    // Password check is mocked (accepts '1234' for everyone)
    if (password !== '1234') throw new Error('Invalid password');

    const tenant = MOCK_TENANTS.find(t => t.email.toLowerCase() === email.toLowerCase());
    if (tenant) {
        return { token: `mock-jwt-token-${tenant.id}`, user: tenant };
    }
    
    // Allow demo login even if not in tenants list yet for UX flow
    if (email === 'demo@customer.com') {
        return { 
            token: 'mock-jwt-token-demo', 
            user: { id: 't_demo', fullName: 'Demo Customer', email: 'demo@customer.com', phone: '555-0000', status: 'active' } 
        };
    }

    throw new Error('User not found. Please register.');
  }

  async registerCustomer(data: { fullName: string, email: string, phone: string, password: string }): Promise<Tenant> {
    await delay(800);
    // Check if exists
    if (MOCK_TENANTS.find(t => t.email === data.email)) {
        throw new Error('Email already registered');
    }
    
    const newTenant: Tenant = {
        id: `t${Date.now()}`,
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        status: 'prospect' // Start as prospect until they rent
    };
    MOCK_TENANTS.push(newTenant);
    return newTenant;
  }

  // --- Houses ---
  async getHouses(): Promise<House[]> {
    await delay(500);
    return [...MOCK_HOUSES];
  }

  async getHouseById(id: string): Promise<House | undefined> {
    await delay(300);
    return MOCK_HOUSES.find(h => h.id === id);
  }

  async addHouse(house: Omit<House, 'id'>): Promise<House> {
    await delay(600);
    const newHouse = { ...house, id: `h${Date.now()}` };
    MOCK_HOUSES.push(newHouse);
    return newHouse;
  }

  async updateHouse(id: string, updates: Partial<House>): Promise<House> {
    await delay(500);
    const index = MOCK_HOUSES.findIndex(h => h.id === id);
    if (index === -1) throw new Error('House not found');
    MOCK_HOUSES[index] = { ...MOCK_HOUSES[index], ...updates };
    return MOCK_HOUSES[index];
  }

  async deleteHouse(id: string): Promise<void> {
    await delay(500);
    const index = MOCK_HOUSES.findIndex(h => h.id === id);
    if (index !== -1) MOCK_HOUSES.splice(index, 1);
  }

  // --- Cars ---
  async getCars(): Promise<Car[]> {
    await delay(500);
    return [...MOCK_CARS];
  }

  async getCarById(id: string): Promise<Car | undefined> {
    await delay(300);
    return MOCK_CARS.find(c => c.id === id);
  }

  async addCar(car: Omit<Car, 'id'>): Promise<Car> {
    await delay(600);
    const newCar = { ...car, id: `c${Date.now()}` };
    MOCK_CARS.push(newCar);
    return newCar;
  }

  async updateCar(id: string, updates: Partial<Car>): Promise<Car> {
    await delay(500);
    const index = MOCK_CARS.findIndex(c => c.id === id);
    if (index === -1) throw new Error('Car not found');
    MOCK_CARS[index] = { ...MOCK_CARS[index], ...updates };
    return MOCK_CARS[index];
  }

  async deleteCar(id: string): Promise<void> {
    await delay(500);
    const index = MOCK_CARS.findIndex(c => c.id === id);
    if (index !== -1) MOCK_CARS.splice(index, 1);
  }

  // --- Tenants ---
  async getTenants(): Promise<Tenant[]> {
    await delay(500);
    return [...MOCK_TENANTS];
  }

  async findTenantByEmail(email: string): Promise<Tenant | undefined> {
    await delay(300);
    // Add safety check for email
    if (!email) return undefined;
    return MOCK_TENANTS.find(t => (t.email || '').toLowerCase() === email.toLowerCase());
  }

  async addTenant(tenant: Omit<Tenant, 'id'>): Promise<Tenant> {
    await delay(600);
    const newTenant = { ...tenant, id: `t${Date.now()}` };
    MOCK_TENANTS.push(newTenant);
    return newTenant;
  }

  async updateTenant(id: string, updates: Partial<Tenant>): Promise<Tenant> {
    await delay(500);
    const index = MOCK_TENANTS.findIndex(t => t.id === id);
    if (index === -1) throw new Error('Tenant not found');
    MOCK_TENANTS[index] = { ...MOCK_TENANTS[index], ...updates };
    return MOCK_TENANTS[index];
  }

  // --- Bookings ---
  async getBookings(): Promise<Booking[]> {
    await delay(500);
    return [...MOCK_BOOKINGS];
  }

  async getBookingsByTenantId(tenantId: string): Promise<Booking[]> {
    await delay(400);
    return MOCK_BOOKINGS.filter(b => b.tenantId === tenantId);
  }

  // Helper to get item image for customer dashboard
  async getItemImage(type: 'house' | 'car', id: string): Promise<string | undefined> {
    if (type === 'house') {
        const h = MOCK_HOUSES.find(x => x.id === id);
        return h?.imageUrl;
    } else {
        const c = MOCK_CARS.find(x => x.id === id);
        return c?.imageUrl;
    }
  }

  async addBooking(booking: Omit<Booking, 'id'>): Promise<Booking> {
    await delay(600);
    const newBooking = { ...booking, id: `b${Date.now()}` };
    MOCK_BOOKINGS.unshift(newBooking); // Add to top

    // AUTOMATION: If admin adds a 'confirmed' booking immediately, mark property as rented
    if (newBooking.status === 'confirmed') {
        if (newBooking.itemType === 'house') {
            const houseIndex = MOCK_HOUSES.findIndex(h => h.id === newBooking.itemId);
            if (houseIndex !== -1) {
                MOCK_HOUSES[houseIndex].status = 'rented';
            }
        } else if (newBooking.itemType === 'car') {
            const carIndex = MOCK_CARS.findIndex(c => c.id === newBooking.itemId);
            if (carIndex !== -1) {
                MOCK_CARS[carIndex].status = 'rented';
            }
        }

        // AUTOMATION: Mark tenant as active
        const tenantIndex = MOCK_TENANTS.findIndex(t => t.id === newBooking.tenantId);
        if (tenantIndex !== -1) {
            MOCK_TENANTS[tenantIndex].status = 'active';
        }
    } else {
        // Even if pending, ensure tenant exists in list (as prospect if not active)
        const tenantIndex = MOCK_TENANTS.findIndex(t => t.id === newBooking.tenantId);
        if (tenantIndex !== -1 && MOCK_TENANTS[tenantIndex].status === 'inactive') {
             MOCK_TENANTS[tenantIndex].status = 'prospect';
        }
    }

    return newBooking;
  }

  async updateBooking(id: string, updates: Partial<Booking>): Promise<Booking> {
    await delay(500);
    const index = MOCK_BOOKINGS.findIndex(b => b.id === id);
    if (index === -1) throw new Error('Booking not found');
    
    // Update the booking in database
    MOCK_BOOKINGS[index] = { ...MOCK_BOOKINGS[index], ...updates };
    const updatedBooking = MOCK_BOOKINGS[index];

    // AUTOMATION: If booking is confirmed, automatically mark the property as 'rented' and tenant as 'active'
    if (updates.status === 'confirmed') {
        // Update Property
        if (updatedBooking.itemType === 'house') {
            const houseIndex = MOCK_HOUSES.findIndex(h => h.id === updatedBooking.itemId);
            if (houseIndex !== -1) {
                MOCK_HOUSES[houseIndex].status = 'rented';
            }
        } else if (updatedBooking.itemType === 'car') {
            const carIndex = MOCK_CARS.findIndex(c => c.id === updatedBooking.itemId);
            if (carIndex !== -1) {
                MOCK_CARS[carIndex].status = 'rented';
            }
        }

        // Update Tenant Status
        const tenantIndex = MOCK_TENANTS.findIndex(t => t.id === updatedBooking.tenantId);
        if (tenantIndex !== -1) {
            MOCK_TENANTS[tenantIndex].status = 'active';
        }
    }

    return updatedBooking;
  }

  // New method to complete/return booking
  async completeBooking(bookingId: string): Promise<void> {
    await delay(600);
    const bookingIndex = MOCK_BOOKINGS.findIndex(b => b.id === bookingId);
    if (bookingIndex === -1) throw new Error('Booking not found');

    const booking = MOCK_BOOKINGS[bookingIndex];
    MOCK_BOOKINGS[bookingIndex] = { ...booking, status: 'completed' };

    // Set item back to available
    if (booking.itemType === 'house') {
        const hIndex = MOCK_HOUSES.findIndex(h => h.id === booking.itemId);
        if (hIndex !== -1) MOCK_HOUSES[hIndex].status = 'available';
    } else {
        const cIndex = MOCK_CARS.findIndex(c => c.id === booking.itemId);
        if (cIndex !== -1) MOCK_CARS[cIndex].status = 'available';
    }

    // Notify Admin Simulation
    console.log(`%c[ADMIN NOTIFICATION] Property Returned`, 'color: orange; font-weight: bold; font-size: 14px');
    console.log(`Item: ${booking.itemName} (${booking.itemType})`);
    console.log(`Tenant: ${booking.tenantName}`);
    console.log(`Status: Marked as Available`);
  }

  // --- Reviews ---
  async getReviews(itemId: string): Promise<Review[]> {
    await delay(400);
    return MOCK_REVIEWS.filter(r => r.itemId === itemId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async getAllReviews(): Promise<Review[]> {
      await delay(400);
      return [...MOCK_REVIEWS];
  }

  async addReview(review: Omit<Review, 'id'>): Promise<Review> {
    await delay(600);
    const newReview = { ...review, id: `r${Date.now()}` };
    MOCK_REVIEWS.push(newReview);

    // Update item rating average
    const itemReviews = MOCK_REVIEWS.filter(r => r.itemId === review.itemId);
    const totalStars = itemReviews.reduce((sum, r) => sum + r.rating, 0);
    const avgRating = totalStars / itemReviews.length;

    if (review.itemType === 'house') {
        const hIndex = MOCK_HOUSES.findIndex(h => h.id === review.itemId);
        if (hIndex !== -1) {
            MOCK_HOUSES[hIndex].rating = parseFloat(avgRating.toFixed(1));
            MOCK_HOUSES[hIndex].reviewCount = itemReviews.length;
        }
    } else {
        const cIndex = MOCK_CARS.findIndex(c => c.id === review.itemId);
        if (cIndex !== -1) {
            MOCK_CARS[cIndex].rating = parseFloat(avgRating.toFixed(1));
            MOCK_CARS[cIndex].reviewCount = itemReviews.length;
        }
    }

    return newReview;
  }

  // --- Payments ---
  async getPayments(): Promise<Payment[]> {
    await delay(500);
    return [...MOCK_PAYMENTS];
  }

  async addPayment(payment: Omit<Payment, 'id'>): Promise<Payment> {
    await delay(600);
    const newPayment = { ...payment, id: `p${Date.now()}` };
    MOCK_PAYMENTS.unshift(newPayment); // Add to top
    return newPayment;
  }

  // --- Email Simulation ---
  async sendBookingConfirmationEmails(booking: Partial<Booking>, tenantEmail: string): Promise<void> {
    await delay(800); // Simulate sending time
    console.log(`%c[EMAIL SENT] To: ${tenantEmail}`, 'color: green; font-weight: bold');
    console.log(`Subject: Booking Confirmation - ${booking.itemName}`);
    console.log(`Body: Dear ${booking.tenantName}, your booking request for ${booking.itemName} from ${booking.startDate} to ${booking.endDate} has been received.`);
    
    console.log(`%c[EMAIL SENT] To: admin@rentmaster.com`, 'color: blue; font-weight: bold');
    console.log(`Subject: New Booking Request`);
    console.log(`Body: A new booking has been requested by ${booking.tenantName} for ${booking.itemName}.`);
  }
}

export const api = new MockApiService();
