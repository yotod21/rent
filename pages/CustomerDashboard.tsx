
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/mockApi';
import { Booking, Review } from '../types';
import { Card, Badge, Button, Modal, Input, Select, StarRating } from '../components/UI';
import { Calendar, CreditCard, Clock, CheckCircle, AlertCircle, ArrowRight, CornerUpLeft, Check, PenTool } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

interface EnhancedBooking extends Booking {
  imageUrl?: string;
}

export const CustomerDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeBookings, setActiveBookings] = useState<EnhancedBooking[]>([]);
  const [pastBookings, setPastBookings] = useState<EnhancedBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [userReviews, setUserReviews] = useState<Review[]>([]);

  // Notifications
  const [showSuccessNotification, setShowSuccessNotification] = useState<string | null>(null);

  // Payment Modal State
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  
  // Return Modal State
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [bookingToReturn, setBookingToReturn] = useState<Booking | null>(null);
  const [isProcessingReturn, setIsProcessingReturn] = useState(false);

  // Review Modal State
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [bookingToReview, setBookingToReview] = useState<Booking | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    if (user) {
      fetchBookings();
    }
  }, [user]);

  const fetchBookings = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const bookings = await api.getBookingsByTenantId(user.id);
      const allReviews = await api.getAllReviews();
      
      // Enhance bookings with images
      const enhanced = await Promise.all(bookings.map(async (b) => {
          const img = await api.getItemImage(b.itemType, b.itemId);
          return { ...b, imageUrl: img };
      }));

      // Split into active and past
      const active = enhanced.filter(b => b.status === 'confirmed' || b.status === 'pending');
      const past = enhanced.filter(b => b.status === 'completed' || b.status === 'cancelled');
      
      // Filter reviews by this user (approximation by name or we could filter by booking IDs)
      // Since we don't have reviewer ID in review mock, we use booking IDs match
      const myBookingIds = bookings.map(b => b.id);
      const myReviews = allReviews.filter(r => myBookingIds.includes(r.bookingId));

      setActiveBookings(active);
      setPastBookings(past);
      setUserReviews(myReviews);
    } catch (error) {
      console.error("Failed to fetch bookings", error);
    } finally {
      setLoading(false);
    }
  };

  // Payment Logic
  const openPaymentModal = (e: React.MouseEvent, booking: Booking) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedBooking(booking);
    setPaymentAmount(booking.totalPrice.toString());
    setIsPaymentModalOpen(true);
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBooking || !user) return;

    setIsProcessingPayment(true);
    try {
        await api.addPayment({
            bookingId: selectedBooking.id,
            tenantName: user.name,
            amount: Number(paymentAmount),
            date: new Date().toISOString().split('T')[0],
            method: paymentMethod as any,
            status: 'paid'
        });
        
        setIsPaymentModalOpen(false);
        setShowSuccessNotification(`Payment of $${Number(paymentAmount).toLocaleString()} successful!`);
        setTimeout(() => setShowSuccessNotification(null), 5000);
    } catch (e) {
        console.error(e);
        alert("Payment Failed. Please try again.");
    } finally {
        setIsProcessingPayment(false);
    }
  };

  // Return Logic
  const initiateReturn = (e: React.MouseEvent, booking: Booking) => {
      e.preventDefault();
      e.stopPropagation();
      setBookingToReturn(booking);
      setIsReturnModalOpen(true);
  };

  const confirmReturnProperty = async () => {
      if (!bookingToReturn) return;
      
      setIsProcessingReturn(true);
      try {
          await api.completeBooking(bookingToReturn.id);
          await fetchBookings(); // Refresh lists
          setIsReturnModalOpen(false);
          setBookingToReturn(null);
          setShowSuccessNotification("Property returned successfully. Admin has been notified.");
          setTimeout(() => setShowSuccessNotification(null), 5000);
      } catch (e) {
          console.error(e);
          alert("Failed to return property.");
      } finally {
          setIsProcessingReturn(false);
      }
  };

  // Review Logic
  const openReviewModal = (booking: Booking) => {
      setBookingToReview(booking);
      setReviewRating(5);
      setReviewComment('');
      setIsReviewModalOpen(true);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!bookingToReview || !user) return;

      setIsSubmittingReview(true);
      try {
          await api.addReview({
              bookingId: bookingToReview.id,
              itemId: bookingToReview.itemId,
              itemType: bookingToReview.itemType,
              reviewerName: user.name,
              rating: reviewRating,
              comment: reviewComment,
              date: new Date().toISOString().split('T')[0]
          });

          await fetchBookings(); // Refresh to update reviewed status
          setIsReviewModalOpen(false);
          setShowSuccessNotification("Thank you for your review!");
          setTimeout(() => setShowSuccessNotification(null), 5000);
      } catch (e) {
          console.error(e);
          alert("Failed to submit review.");
      } finally {
          setIsSubmittingReview(false);
      }
  };

  const hasReviewed = (bookingId: string) => {
      return userReviews.some(r => r.bookingId === bookingId);
  };

  if (loading) return <div className="p-20 text-center">Loading your dashboard...</div>;

  return (
    <div className="min-h-screen bg-slate-50 py-12 relative">
      {/* Success Notification */}
      {showSuccessNotification && (
          <div className="fixed top-24 right-4 z-50 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-lg shadow-lg flex items-center animate-bounce-in">
              <Check className="w-5 h-5 mr-2 text-emerald-600" />
              {showSuccessNotification}
          </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">My Rentals</h1>
          <p className="text-slate-500 mt-2">Manage your bookings and payments.</p>
        </div>

        {/* Active Rentals Section */}
        <section className="mb-12">
          <div className="flex items-center mb-6">
             <div className="bg-indigo-100 p-2 rounded-lg mr-3">
                 <Clock className="w-5 h-5 text-indigo-600" />
             </div>
             <h2 className="text-xl font-bold text-slate-900">Active & Upcoming</h2>
          </div>

          {activeBookings.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeBookings.map((booking) => (
                <Card key={booking.id} className="overflow-hidden hover:shadow-md transition-shadow">
                  <div className="h-40 bg-slate-200 relative">
                     {booking.imageUrl ? (
                         <img src={booking.imageUrl} alt={booking.itemName} className="w-full h-full object-cover" />
                     ) : (
                         <div className="w-full h-full flex items-center justify-center text-slate-400">No Image</div>
                     )}
                     <div className="absolute top-4 right-4">
                         <Badge status={booking.status} />
                     </div>
                  </div>
                  <div className="p-5">
                    <h3 className="font-bold text-lg text-slate-900 mb-1">{booking.itemName}</h3>
                    <p className="text-sm text-slate-500 capitalize mb-4">{booking.itemType} Rental</p>
                    
                    <div className="space-y-3 mb-6">
                        <div className="flex items-center text-sm text-slate-600">
                            <Calendar className="w-4 h-4 mr-2 text-indigo-500" />
                            <span>{booking.startDate} to {booking.endDate}</span>
                        </div>
                        <div className="flex items-center text-sm text-slate-600">
                             <CreditCard className="w-4 h-4 mr-2 text-indigo-500" />
                             <span>Total: ${booking.totalPrice.toLocaleString()}</span>
                        </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 space-y-2">
                        <div className="flex gap-2">
                            <Button 
                                type="button"
                                className="flex-1 text-xs" 
                                onClick={(e) => openPaymentModal(e, booking)}
                                disabled={booking.status === 'pending'}
                            >
                                <CreditCard className="w-3 h-3 mr-1" /> Pay
                            </Button>
                            {booking.status === 'confirmed' && (
                                <Button 
                                    type="button"
                                    variant="secondary"
                                    className="flex-1 text-xs bg-amber-50 text-amber-800 hover:bg-amber-100 border-amber-200"
                                    onClick={(e) => initiateReturn(e, booking)}
                                >
                                    <CornerUpLeft className="w-3 h-3 mr-1" /> Return
                                </Button>
                            )}
                        </div>
                        <Link 
                            to={`/rentals/item/${booking.itemType}/${booking.itemId}`}
                            className="block w-full"
                        >
                            <Button 
                                type="button"
                                variant="outline" 
                                className="w-full text-xs border-dashed"
                            >
                                View Details
                            </Button>
                        </Link>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="bg-white p-8 rounded-xl border border-dashed border-slate-300 text-center">
                <p className="text-slate-500 mb-4">You don't have any active rentals at the moment.</p>
                <div className="flex justify-center gap-4">
                    <Link to="/rentals/houses"><Button>Browse Houses</Button></Link>
                    <Link to="/rentals/cars"><Button variant="secondary">Browse Cars</Button></Link>
                </div>
            </div>
          )}
        </section>

        {/* History Section */}
        <section>
          <div className="flex items-center mb-6">
             <div className="bg-slate-100 p-2 rounded-lg mr-3">
                 <CheckCircle className="w-5 h-5 text-slate-600" />
             </div>
             <h2 className="text-xl font-bold text-slate-900">Booking History</h2>
          </div>

          {pastBookings.length > 0 ? (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                  <table className="min-w-full divide-y divide-slate-200">
                      <thead className="bg-slate-50">
                          <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Item</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Dates</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Total</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Actions</th>
                          </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-slate-200">
                          {pastBookings.map((booking) => (
                              <tr key={booking.id}>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                      <div className="font-medium text-slate-900">{booking.itemName}</div>
                                      <div className="text-xs text-slate-500 capitalize">{booking.itemType}</div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                                      {booking.startDate} <span className="mx-1">-</span> {booking.endDate}
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                                      ${booking.totalPrice.toLocaleString()}
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                      <Badge status={booking.status} />
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                      {booking.status === 'completed' && !hasReviewed(booking.id) && (
                                          <button 
                                              onClick={() => openReviewModal(booking)}
                                              className="text-indigo-600 hover:text-indigo-800 text-sm font-medium flex items-center"
                                          >
                                              <PenTool className="w-3 h-3 mr-1" /> Write Review
                                          </button>
                                      )}
                                      {booking.status === 'completed' && hasReviewed(booking.id) && (
                                          <span className="text-slate-400 text-sm italic">Reviewed</span>
                                      )}
                                  </td>
                              </tr>
                          ))}
                      </tbody>
                  </table>
              </div>
          ) : (
              <p className="text-slate-500 italic">No past booking history found.</p>
          )}
        </section>

        {/* Payment Modal */}
        <Modal 
            isOpen={isPaymentModalOpen} 
            onClose={() => setIsPaymentModalOpen(false)} 
            title="Make a Payment"
        >
            <form onSubmit={handlePaymentSubmit} className="space-y-4">
                <div className="bg-slate-50 p-4 rounded-lg mb-4">
                    <p className="text-sm text-slate-500">Paying for:</p>
                    <p className="font-bold text-slate-900">{selectedBooking?.itemName}</p>
                </div>

                <Input 
                    label="Amount ($)" 
                    type="number"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    required
                />

                <Select 
                    label="Payment Method"
                    options={[
                        { value: 'Credit Card', label: 'Credit Card' },
                        { value: 'Bank Transfer', label: 'Bank Transfer' },
                        { value: 'PayPal', label: 'PayPal' }
                    ]}
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                />

                <div className="pt-4 flex justify-end space-x-3">
                    <Button type="button" variant="secondary" onClick={() => setIsPaymentModalOpen(false)}>Cancel</Button>
                    <Button type="submit" isLoading={isProcessingPayment}>
                         Pay ${Number(paymentAmount).toLocaleString()}
                    </Button>
                </div>
            </form>
        </Modal>

        {/* Return Property Confirmation Modal */}
        <Modal 
            isOpen={isReturnModalOpen} 
            onClose={() => setIsReturnModalOpen(false)} 
            title="Confirm Return"
        >
            <div className="space-y-4">
                <div className="bg-amber-50 border border-amber-100 rounded-lg p-4 flex items-start">
                    <AlertCircle className="w-5 h-5 text-amber-600 mr-3 mt-0.5" />
                    <p className="text-sm text-amber-800">
                        Are you sure you want to return <strong>{bookingToReturn?.itemName}</strong>? 
                        This will mark your rental as completed and notify the admin.
                    </p>
                </div>
                
                <p className="text-sm text-slate-500">
                    Once returned, this item will be removed from your active rentals list.
                </p>

                <div className="pt-4 flex justify-end space-x-3">
                    <Button type="button" variant="secondary" onClick={() => setIsReturnModalOpen(false)}>Cancel</Button>
                    <Button 
                        type="button" 
                        variant="primary" // Changed from danger to primary as returning is a positive action usually
                        className="bg-emerald-600 hover:bg-emerald-700"
                        onClick={confirmReturnProperty} 
                        isLoading={isProcessingReturn}
                    >
                         Confirm Return
                    </Button>
                </div>
            </div>
        </Modal>

        {/* Review Modal */}
        <Modal
            isOpen={isReviewModalOpen}
            onClose={() => setIsReviewModalOpen(false)}
            title="Write a Review"
        >
            <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div className="bg-slate-50 p-4 rounded-lg mb-4">
                    <p className="text-sm text-slate-500 mb-1">Reviewing:</p>
                    <p className="font-bold text-slate-900">{bookingToReview?.itemName}</p>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Rating</label>
                    <StarRating 
                        rating={reviewRating} 
                        setRating={setReviewRating} 
                        size={32}
                        className="mb-2"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Comments</label>
                    <textarea
                        className="block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-3"
                        rows={4}
                        placeholder="Share your experience..."
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        required
                    />
                </div>

                <div className="pt-4 flex justify-end space-x-3">
                    <Button type="button" variant="secondary" onClick={() => setIsReviewModalOpen(false)}>Cancel</Button>
                    <Button type="submit" isLoading={isSubmittingReview}>Submit Review</Button>
                </div>
            </form>
        </Modal>

      </div>
    </div>
  );
};
