
import React from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/mockApi';
import { House, Car } from '../types';
import { Card, Badge, Button, StarRating } from '../components/UI';
import { Search, MapPin, Filter } from 'lucide-react';

interface PublicListingsProps {
  type: 'house' | 'car';
}

export const PublicListings: React.FC<PublicListingsProps> = ({ type }) => {
  const [items, setItems] = React.useState<(House | Car)[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [searchTerm, setSearchTerm] = React.useState('');

  React.useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      if (type === 'house') {
        const data = await api.getHouses();
        // Filter unavailable properties for customers
        setItems(data.filter(h => h.status === 'available'));
      } else {
        const data = await api.getCars();
        // Filter unavailable cars for customers
        setItems(data.filter(c => c.status === 'available'));
      }
      setLoading(false);
    };
    loadData();
  }, [type]);

  const filteredItems = items.filter(item => {
    const search = (searchTerm || '').toLowerCase();
    if (type === 'house') {
      const h = item as House;
      return (h.title || '').toLowerCase().includes(search) || (h.location || '').toLowerCase().includes(search);
    } else {
      const c = item as Car;
      return (c.brand || '').toLowerCase().includes(search) || (c.model || '').toLowerCase().includes(search);
    }
  });

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              {type === 'house' ? 'Rent a House' : 'Rent a Vehicle'}
            </h1>
            <p className="text-slate-500 mt-2">
              {type === 'house' 
                ? 'Explore our curated selection of properties available for rent.' 
                : 'Choose from our premium fleet of vehicles for your journey.'}
            </p>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 mb-8 flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                    type="text"
                    placeholder={`Search ${type === 'house' ? 'locations, titles...' : 'brands, models...'}`}
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <Button variant="outline" className="md:w-auto">
                <Filter className="w-4 h-4 mr-2" /> Filters
            </Button>
        </div>

        {loading ? (
            <div className="text-center py-20">Loading...</div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredItems.map(item => (
                    <Link to={`/rentals/item/${type}/${item.id}`} key={item.id} className="group">
                        <Card className="h-full overflow-hidden hover:shadow-lg transition-all duration-300">
                            <div className="relative h-60 overflow-hidden">
                                <img 
                                    src={item.imageUrl} 
                                    alt={'title' in item ? item.title : `${item.brand} ${item.model}`} 
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                <div className="absolute top-4 right-4">
                                    <Badge status={item.status} />
                                </div>
                            </div>
                            <div className="p-6">
                                <h3 className="text-xl font-bold text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors">
                                    {'title' in item ? item.title : `${item.brand} ${item.model}`}
                                </h3>

                                <div className="flex items-center mb-3">
                                    <StarRating rating={item.rating || 0} readOnly size={14} />
                                    <span className="text-xs text-slate-500 ml-2">
                                        ({item.reviewCount || 0} reviews)
                                    </span>
                                </div>
                                
                                {'location' in item && (
                                    <div className="flex items-center text-slate-500 text-sm mb-4">
                                        <MapPin className="w-4 h-4 mr-1" /> {(item as House).location}
                                    </div>
                                )}
                                
                                <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
                                    <div className="flex items-center text-indigo-600 font-bold text-2xl">
                                        ${item.price.toLocaleString()}
                                        <span className="text-sm font-normal text-slate-500 ml-1">
                                            / {type === 'house' ? 'month' : 'day'}
                                        </span>
                                    </div>
                                    <span className="text-sm font-medium text-indigo-600 group-hover:translate-x-1 transition-transform inline-flex items-center">
                                        Details <span className="ml-1">→</span>
                                    </span>
                                </div>
                            </div>
                        </Card>
                    </Link>
                ))}

                {filteredItems.length === 0 && (
                    <div className="col-span-full text-center py-12 text-slate-500">
                        No available items found matching your search.
                    </div>
                )}
            </div>
        )}
      </div>
    </div>
  );
};
