import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Home, Car, Star } from 'lucide-react';
import { api } from '../services/mockApi';
import { House, Car as CarType } from '../types';
import { Card, Badge, Button } from '../components/UI';

export const PublicHome: React.FC = () => {
  const [featuredHouses, setFeaturedHouses] = React.useState<House[]>([]);
  const [featuredCars, setFeaturedCars] = React.useState<CarType[]>([]);

  React.useEffect(() => {
    const loadData = async () => {
        const [houses, cars] = await Promise.all([
            api.getHouses(),
            api.getCars()
        ]);
        // Filter for available only
        setFeaturedHouses(houses.filter(h => h.status === 'available').slice(0, 3));
        setFeaturedCars(cars.filter(c => c.status === 'available').slice(0, 3));
    };
    loadData();
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-slate-900 py-24 sm:py-32 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1600596542815-e32870110018?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80" 
            alt="Hero background" 
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-900/90"></div>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight mb-6">
            Find Your Perfect <span className="text-indigo-400">Stay</span> & <span className="text-indigo-400">Drive</span>
          </h1>
          <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto mb-10">
            Discover luxury homes and premium vehicles for your next adventure. Seamless booking, exceptional quality.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link to="/rentals/houses">
              <Button className="w-full sm:w-auto h-12 px-8 text-base">
                <Home className="w-5 h-5 mr-2" /> Browse Houses
              </Button>
            </Link>
            <Link to="/rentals/cars">
              <Button variant="secondary" className="w-full sm:w-auto h-12 px-8 text-base">
                <Car className="w-5 h-5 mr-2" /> Browse Cars
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Houses */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl font-bold text-slate-900">Featured Properties</h2>
              <p className="mt-2 text-slate-500">Hand-picked homes available now.</p>
            </div>
            <Link to="/rentals/houses" className="text-indigo-600 font-medium flex items-center hover:text-indigo-700">
              View All <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredHouses.map(house => (
              <Link to={`/rentals/item/house/${house.id}`} key={house.id} className="group">
                <Card className="h-full overflow-hidden hover:shadow-lg transition-all duration-300 border-none shadow-md">
                  <div className="relative h-64 overflow-hidden">
                    <img 
                      src={house.imageUrl} 
                      alt={house.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-4 right-4">
                      <Badge status={house.status} />
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{house.title}</h3>
                    </div>
                    <p className="text-slate-500 text-sm mb-4 flex items-center">
                        <span className="inline-block w-2 h-2 rounded-full bg-slate-300 mr-2"></span>
                        {house.location}
                    </p>
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
                        <span className="text-2xl font-bold text-indigo-600">${house.price.toLocaleString()}</span>
                        <span className="text-sm text-slate-500">/ month</span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
            {featuredHouses.length === 0 && (
                <div className="col-span-full text-center text-slate-400 py-8">No featured properties available.</div>
            )}
          </div>
        </div>
      </section>

      {/* Featured Cars */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl font-bold text-slate-900">Premium Fleet</h2>
              <p className="mt-2 text-slate-500">Drive in style with our available vehicles.</p>
            </div>
            <Link to="/rentals/cars" className="text-indigo-600 font-medium flex items-center hover:text-indigo-700">
              View All <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredCars.map(car => (
              <Link to={`/rentals/item/car/${car.id}`} key={car.id} className="group">
                <Card className="h-full overflow-hidden hover:shadow-lg transition-all duration-300 border-none shadow-md">
                  <div className="relative h-56 overflow-hidden">
                    <img 
                      src={car.imageUrl} 
                      alt={`${car.brand} ${car.model}`} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-4 right-4">
                      <Badge status={car.status} />
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors">{car.brand} {car.model}</h3>
                    <div className="flex items-center space-x-1 mb-4">
                        {[1,2,3,4,5].map(i => <Star key={i} className="w-4 h-4 text-amber-400 fill-current" />)}
                        <span className="text-xs text-slate-500 ml-2">(12 reviews)</span>
                    </div>
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
                        <span className="text-2xl font-bold text-indigo-600">${car.price.toLocaleString()}</span>
                        <span className="text-sm text-slate-500">/ day</span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
             {featuredCars.length === 0 && (
                <div className="col-span-full text-center text-slate-400 py-8">No featured cars available.</div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};