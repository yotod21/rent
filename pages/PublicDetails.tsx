
import React from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { api } from '../services/mockApi';
import { useAuth } from '../context/AuthContext';
import { House, Car, Review } from '../types';
import { Button, Badge, Card, Input, StarRating } from '../components/UI';
import { MapPin, Check, Calendar, ArrowLeft, Mail, LogIn, User } from 'lucide-react';

export const PublicDetails: React.FC = () => {
  const { type, id } = useParams<{ type: string; id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  
  const [item, setItem] = React.useState<House | Car | null>(null);
  const [reviews, setReviews] = React.useState<Review[]>([]);
  const [loading, setLoading] = React.useState(true);
  
  // Booking Form State
  const [bookingForm, setBookingForm] = React.useState({
      startDate: '',
      endDate: ''
  });
  const [isBooking, setIsBooking] = React.useState(false);
  const [bookingSuccess, setBookingSuccess] = React.useState(false);

  React.useEffect(() => {
    const loadItem = async () => {
        if (!id || !type) return;
        setLoading(true);
        try {
            if (type === 'house') {
                const data = await api.getHouseById(id);
                setItem(data || null);
            } else {
                const data = await api.getCarById(id);
                setItem(data || null);
            }
            
            const reviewsData = await api.getReviews(id);
            setReviews(reviewsData);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };
    loadItem();
  }, [type, id]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!item || !type || !id || !user) return;
    
    setIsBooking(true);
    try {
        // 2. Create Booking
        const newBooking = await api.addBooking({
            tenantId: user.id,
            tenantName: user.name,
            itemType: type as 'house' | 'car',
            itemId: id,
            itemName: 'title' in item ? item.title : `${item.brand} ${item.model}`,
            startDate: bookingForm.startDate,
            endDate: bookingForm.endDate,
            totalPrice: item.price, // Simplified calculation
            status: 'pending'
        });

        // 3. Send Confirmation Emails
        if (user.email) {
             await api.sendBookingConfirmationEmails(newBooking, user.email);
        }

        setBookingSuccess(true);
    } catch (error) {
        console.error("Booking failed", error);
        alert("Something went wrong. Please try again.");
    } finally {
        setIsBooking(false);
    }
  };

  const handleLoginRedirect = () => {
    navigate('/login', { state: { from: location } });
  };

  if (loading) return <div className="p-20 text-center">Loading details...</div>;
  if (!item) return <div className="p-20 text-center">Item not found. <Button onClick={() => navigate(-1)} className="ml-4">Go Back</Button></div>;

  return (
    <div className="bg-white min-h-screen pb-20">
        {/* Header Image */}
        <div className="relative h-[40vh] md:h-[50vh] bg-slate-900">
            <img 
                src={item.imageUrl} 
                alt={'title' in item ? item.title : item.brand} 
                className="w-full h-full object-cover opacity-80"
            />
            <div className="absolute top-6 left-6 z-10">
                <Button variant="secondary" onClick={() => navigate(-1)} className="bg-white/90 hover:bg-white">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black/80 to-transparent">
                <div className="max-w-7xl mx-auto">
                    <Badge status={item.status} className="mb-4" />
                    <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
                        {'title' in item ? item.title : `${item.brand} ${item.model}`}
                    </h1>
                    
                    <div className="flex items-center text-white/90 mb-2">
                         <StarRating rating={item.rating || 0} readOnly size={18} className="mr-2" />
                         <span className="font-medium">{item.rating || 'New'}</span>
                         <span className="mx-2">•</span>
                         <span>{item.reviewCount || 0} reviews</span>
                    </div>

                    {'location' in item && (
                        <p className="text-xl text-slate-200 flex items-center">
                            <MapPin className="w-5 h-5 mr-2" /> {(item as House).location}
                        </p>
                    )}
                </div>
            </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Left Column: Details */}
            <div className="lg:col-span-2 space-y-8">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-4">About this {type}</h2>
                    <p className="text-slate-600 leading-relaxed text-lg">
                        Experience premium quality with this {type === 'house' ? 'beautiful property' : 'top-tier vehicle'}. 
                        Perfect for your needs, offering comfort, style, and reliability. 
                        Book now to secure your dates.
                    </p>
                    
                    {'description' in item && item.description && (
                        <div className="mt-4 p-4 bg-slate-50 rounded-lg border border-slate-100">
                            <p className="text-slate-700">{item.description}</p>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-slate-50 p-6 rounded-xl">
                        <h3 className="font-semibold text-slate-900 mb-2">Features</h3>
                        <ul className="space-y-2">
                            {'amenities' in item && item.amenities?.map((amenity, idx) => (
                                <li key={idx} className="flex items-center text-slate-600">
                                    <Check className="w-4 h-4 mr-2 text-green-500" /> {amenity}
                                </li>
                            ))}
                            
                            {'transmission' in item && (
                                <>
                                    <li className="flex items-center text-slate-600"><Check className="w-4 h-4 mr-2 text-green-500" /> {item.transmission} Transmission</li>
                                    <li className="flex items-center text-slate-600"><Check className="w-4 h-4 mr-2 text-green-500" /> {item.fuelType}</li>
                                    <li className="flex items-center text-slate-600"><Check className="w-4 h-4 mr-2 text-green-500" /> {item.seats} Seats</li>
                                    <li className="flex items-center text-slate-600"><Check className="w-4 h-4 mr-2 text-green-500" /> Year: {item.year}</li>
                                </>
                            )}
                        </ul>
                    </div>
                    <div className="bg-slate-50 p-6 rounded-xl">
                         <h3 className="font-semibold text-slate-900 mb-2">Pricing</h3>
                         <div className="text-3xl font-bold text-indigo-600">
                            ${item.price.toLocaleString()}
                            <span className="text-base font-normal text-slate-500 ml-1">
                                / {type === 'house' ? 'month' : 'day'}
                            </span>
                         </div>
                         <p className="text-sm text-slate-500 mt-2">Includes taxes and fees.</p>
                    </div>
                </div>
                
                {/* Reviews Section */}
                <div className="border-t border-slate-200 pt-8 mt-8">
                    <h2 className="text-2xl font-bold text-slate-900 mb-6">Guest Reviews</h2>
                    
                    {reviews.length > 0 ? (
                        <div className="space-y-6">
                            {reviews.map(review => (
                                <div key={review.id} className="border-b border-slate-100 pb-6 last:border-0">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center">
                                            <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 mr-3">
                                                <User size={20} />
                                            </div>
                                            <div>
                                                <p className="font-medium text-slate-900">{review.reviewerName}</p>
                                                <p className="text-xs text-slate-500">{review.date}</p>
                                            </div>
                                        </div>
                                        <StarRating rating={review.rating} readOnly size={16} />
                                    </div>
                                    <p className="text-slate-600 mt-2 pl-13 ml-12">{review.comment}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-slate-500 italic">No reviews yet. Be the first to rent and review!</p>
                    )}
                </div>
            </div>

            {/* Right Column: Booking Form */}
            <div className="lg:col-span-1">
                <Card className="p-6 sticky top-24 shadow-xl border-indigo-100">
                    {!user ? (
                        <div className="text-center py-8">
                            <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4 text-indigo-600">
                                <LogIn size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 mb-2">Log in to Book</h3>
                            <p className="text-slate-500 mb-6">
                                You need to be signed in to make a reservation for this item.
                            </p>
                            <Button onClick={handleLoginRedirect} className="w-full">
                                Sign In / Register
                            </Button>
                        </div>
                    ) : bookingSuccess ? (
                        <div className="text-center py-8">
                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Check className="w-8 h-8 text-green-600" />
                            </div>
                            <h3 className="text-2xl font-bold text-slate-900 mb-2">Booking Requested!</h3>
                            <p className="text-slate-600 mb-4">
                                Thank you {user.name}. We have received your request.
                            </p>
                            {user.email && (
                                <div className="bg-indigo-50 p-3 rounded-lg mb-6 text-sm text-indigo-800 flex items-start text-left">
                                    <Mail className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                                    <span>Confirmation sent to <strong>{user.email}</strong>.</span>
                                </div>
                            )}
                            <Button onClick={() => navigate('/')} className="w-full">Back to Home</Button>
                        </div>
                    ) : (
                        <form onSubmit={handleBook} className="space-y-4">
                            <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
                                <Calendar className="w-5 h-5 mr-2" /> Book Now
                            </h3>

                            <div className="bg-slate-50 p-4 rounded-lg mb-4 border border-slate-100">
                                <p className="text-sm text-slate-500">Booking as:</p>
                                <p className="font-medium text-slate-900">{user.name}</p>
                                <p className="text-xs text-slate-400">{user.email}</p>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <Input 
                                    label="Start Date" 
                                    type="date" 
                                    required 
                                    value={bookingForm.startDate}
                                    onChange={e => setBookingForm({...bookingForm, startDate: e.target.value})}
                                />
                                <Input 
                                    label="End Date" 
                                    type="date" 
                                    required 
                                    value={bookingForm.endDate}
                                    onChange={e => setBookingForm({...bookingForm, endDate: e.target.value})}
                                />
                            </div>

                            <div className="pt-4">
                                <Button type="submit" className="w-full h-12 text-lg" isLoading={isBooking}>
                                    Send Booking Request
                                </Button>
                                <p className="text-xs text-center text-slate-400 mt-3">
                                    You won't be charged yet.
                                </p>
                            </div>
                        </form>
                    )}
                </Card>
            </div>
        </div>
    </div>
  );
};
