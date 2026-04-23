import axios from 'axios';
import { AnimatePresence, motion } from 'framer-motion';
import {
    Bell,
    Calendar, CreditCard,
    Download,
    Edit2,
    Eye, EyeOff,
    Heart,
    Loader2,
    LogOut,
    Settings,
    Star,
    Trash2,
    Upload,
    User as UserIcon,
    X
} from 'lucide-react';
import { useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AuthContext } from '../context/AuthContext';

const apiUrl = 'http://localhost:5000/api';

// Tab Icons
const TAB_CONFIG = {
    profile: { icon: UserIcon, label: 'Profile', id: 'profile' },
    bookings: { icon: Calendar, label: 'Bookings', id: 'bookings' },
    payments: { icon: CreditCard, label: 'Payments', id: 'payments' },
    wishlist: { icon: Heart, label: 'Wishlist', id: 'wishlist' },
    reviews: { icon: Star, label: 'Reviews', id: 'reviews' },
    notifications: { icon: Bell, label: 'Notifications', id: 'notifications' },
    settings: { icon: Settings, label: 'Settings', id: 'settings' }
};

const UserDashboard = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('profile');
    const [loading, setLoading] = useState(false);

    // Profile State
    const [profileForm, setProfileForm] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: '',
        avatar: user?.avatar || ''
    });
    const [editingProfile, setEditingProfile] = useState(false);
    const [passwordForm, setPasswordForm] = useState({ current: '', new: '', confirm: '' });
    const [showPassword, setShowPassword] = useState(false);

    // Bookings State
    const [bookings, setBookings] = useState([]);
    const [bookingFilter, setBookingFilter] = useState('all');
    const [selectedBooking, setSelectedBooking] = useState(null);

    // Payments State
    const [payments, setPayments] = useState([]);
    const [invoices, setInvoices] = useState([]);

    // Wishlist State
    const [wishlist, setWishlist] = useState([]);

    // Reviews State
    const [reviews, setReviews] = useState([]);
    const [writingReview, setWritingReview] = useState(null);
    const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });

    // Notifications State
    const [notifications, setNotifications] = useState([]);
    const [notificationPrefs, setNotificationPrefs] = useState({
        bookingUpdates: true,
        offers: true,
        checkInReminders: true,
        reviews: true,
        email: true
    });

    // Settings State
    const [settings, setSettings] = useState({
        language: 'en',
        notifications: true,
        privateProfile: false,
        emailSubscription: true
    });

    const authConfig = useMemo(() => ({
        headers: { Authorization: `Bearer ${user?.token}` }
    }), [user?.token]);

    // Fetch all data on mount
    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        fetchAllData();
    }, [user, navigate]);

    const fetchAllData = async () => {
        setLoading(true);
        try {
            const [bookingsRes, wishlistRes, reviewsRes, paymentsRes, notificationsRes] = await Promise.all([
                axios.get(`${apiUrl}/bookings/mybookings`, authConfig).catch(() => ({ data: [] })),
                axios.get(`${apiUrl}/users/${user?._id}/wishlist`, authConfig).catch(() => ({ data: [] })),
                axios.get(`${apiUrl}/reviews/myreviews`, authConfig).catch(() => ({ data: [] })),
                axios.get(`${apiUrl}/payments/myhistory`, authConfig).catch(() => ({ data: [] })),
                axios.get(`${apiUrl}/notifications`, authConfig).catch(() => ({ data: [] }))
            ]);

            setBookings(bookingsRes.data || []);
            setWishlist(wishlistRes.data || []);
            setReviews(reviewsRes.data || []);
            setPayments(paymentsRes.data || []);
            setNotifications(notificationsRes.data || []);

            // Mock invoices data
            setInvoices(paymentsRes.data?.map((payment, idx) => ({
                id: idx + 1,
                bookingId: payment.bookingId,
                amount: payment.amount,
                date: payment.date,
                status: 'completed'
            })) || []);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredBookings = useMemo(() => {
        const now = new Date();
        if (bookingFilter === 'upcoming') {
            return bookings.filter(b => new Date(b.checkInDate) > now && !b.isCancelled);
        } else if (bookingFilter === 'past') {
            return bookings.filter(b => new Date(b.checkOutDate) < now || b.isCancelled);
        }
        return bookings;
    }, [bookings, bookingFilter]);

    // Profile Functions
    const handleUpdateProfile = async () => {
        try {
            setLoading(true);
            await axios.put(`${apiUrl}/users/profile`, profileForm, authConfig);
            toast.success('Profile updated successfully');
            setEditingProfile(false);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const handleChangePassword = async () => {
        if (passwordForm.new !== passwordForm.confirm) {
            toast.error('Passwords do not match');
            return;
        }
        try {
            setLoading(true);
            await axios.put(`${apiUrl}/users/change-password`, passwordForm, authConfig);
            toast.success('Password changed successfully');
            setPasswordForm({ current: '', new: '', confirm: '' });
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to change password');
        } finally {
            setLoading(false);
        }
    };

    const handleAvatarUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('avatar', file);

        try {
            setLoading(true);
            const { data } = await axios.post(`${apiUrl}/users/upload-avatar`, formData, {
                headers: {
                    Authorization: `Bearer ${user?.token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });
            setProfileForm(prev => ({ ...prev, avatar: data.avatar }));
            toast.success('Avatar updated successfully');
        } catch (error) {
            toast.error('Failed to upload avatar');
        } finally {
            setLoading(false);
        }
    };

    // Booking Functions
    const handleCancelBooking = async (bookingId) => {
        if (!window.confirm('Are you sure you want to cancel this booking?')) return;
        try {
            setLoading(true);
            await axios.put(`${apiUrl}/bookings/${bookingId}/cancel`, {}, authConfig);
            toast.success('Booking cancelled successfully');
            fetchAllData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to cancel booking');
        } finally {
            setLoading(false);
        }
    };

    // Wishlist Functions
    const handleToggleWishlist = async (roomId) => {
        try {
            await axios.post(`${apiUrl}/users/wishlist/${roomId}`, {}, authConfig);
            fetchAllData();
            toast.success('Wishlist updated');
        } catch (error) {
            toast.error('Failed to update wishlist');
        }
    };

    const handleQuickRebook = (room) => {
        navigate('/booking', { state: { room } });
    };

    // Review Functions
    const handleSubmitReview = async (bookingId) => {
        if (!reviewForm.comment.trim()) {
            toast.error('Please write a review');
            return;
        }
        try {
            setLoading(true);
            await axios.post(`${apiUrl}/reviews`, {
                bookingId,
                rating: reviewForm.rating,
                comment: reviewForm.comment
            }, authConfig);
            toast.success('Review submitted successfully');
            setWritingReview(null);
            setReviewForm({ rating: 5, comment: '' });
            fetchAllData();
        } catch (error) {
            toast.error('Failed to submit review');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteReview = async (reviewId) => {
        if (!window.confirm('Delete this review?')) return;
        try {
            setLoading(true);
            await axios.delete(`${apiUrl}/reviews/${reviewId}`, authConfig);
            toast.success('Review deleted');
            fetchAllData();
        } catch (error) {
            toast.error('Failed to delete review');
        } finally {
            setLoading(false);
        }
    };

    // Notification Functions
    const handleClearNotifications = async () => {
        try {
            await axios.delete(`${apiUrl}/notifications`, authConfig);
            setNotifications([]);
            toast.success('Notifications cleared');
        } catch (error) {
            toast.error('Failed to clear notifications');
        }
    };

    const handleUpdateNotificationPrefs = async () => {
        try {
            setLoading(true);
            await axios.put(`${apiUrl}/users/notification-preferences`, notificationPrefs, authConfig);
            toast.success('Notification preferences updated');
        } catch (error) {
            toast.error('Failed to update preferences');
        } finally {
            setLoading(false);
        }
    };

    // Download Invoice
    const handleDownloadInvoice = (invoice) => {
        toast.info('Invoice download feature coming soon');
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'profile':
                return <ProfileTab {...{ profileForm, setProfileForm, editingProfile, setEditingProfile, passwordForm, setPasswordForm, showPassword, setShowPassword, handleUpdateProfile, handleChangePassword, handleAvatarUpload, loading }} />;
            case 'bookings':
                return <BookingsTab {...{ filteredBookings, bookingFilter, setBookingFilter, selectedBooking, setSelectedBooking, handleCancelBooking, loading }} />;
            case 'payments':
                return <PaymentsTab {...{ payments, invoices, handleDownloadInvoice, loading }} />;
            case 'wishlist':
                return <WishlistTab {...{ wishlist, handleToggleWishlist, handleQuickRebook, loading }} />;
            case 'reviews':
                return <ReviewsTab {...{ reviews, bookings, writingReview, setWritingReview, reviewForm, setReviewForm, handleSubmitReview, handleDeleteReview, loading }} />;
            case 'notifications':
                return <NotificationsTab {...{ notifications, notificationPrefs, setNotificationPrefs, handleUpdateNotificationPrefs, handleClearNotifications, loading }} />;
            case 'settings':
                return <SettingsTab {...{ settings, setSettings, handleUpdateNotificationPrefs, loading }} />;
            default:
                return null;
        }
    };

    if (!user) return null;

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 pt-28 pb-20">
            <div className="container mx-auto px-4 md:px-6">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-12"
                >
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h1 className="text-4xl font-serif text-slate-900 mb-2">Welcome back, {user.name}!</h1>
                            <p className="text-slate-600">Manage your resort bookings and account</p>
                        </div>
                        <button
                            onClick={() => { logout(); navigate('/'); }}
                            className="flex items-center gap-2 px-6 py-3 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors font-medium"
                        >
                            <LogOut size={18} /> Logout
                        </button>
                    </div>
                </motion.div>

                {/* Tabs Navigation */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="mb-8"
                >
                    <div className="bg-white rounded-xl shadow-sm p-2 overflow-x-auto">
                        <div className="flex gap-2 min-w-max md:min-w-0">
                            {Object.entries(TAB_CONFIG).map(([key, { icon: Icon, label }]) => (
                                <button
                                    key={key}
                                    onClick={() => setActiveTab(key)}
                                    className={`flex items-center gap-2 px-4 py-3 rounded-lg font-medium transition-all whitespace-nowrap ${
                                        activeTab === key
                                            ? 'bg-[#1b6b5f] text-white shadow-md'
                                            : 'text-slate-600 hover:bg-slate-100'
                                    }`}
                                >
                                    <Icon size={18} />
                                    <span className="hidden sm:inline">{label}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </motion.div>

                {/* Content Area */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white rounded-xl shadow-sm"
                >
                    {loading && activeTab !== 'bookings' ? (
                        <div className="flex justify-center items-center py-32">
                            <Loader2 className="animate-spin text-[#1b6b5f]" size={40} />
                        </div>
                    ) : (
                        <div className="p-6 md:p-8">
                            {renderContent()}
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
};

// Profile Tab Component
const ProfileTab = ({ profileForm, setProfileForm, editingProfile, setEditingProfile, passwordForm, setPasswordForm, showPassword, setShowPassword, handleUpdateProfile, handleChangePassword, handleAvatarUpload, loading }) => {
    return (
        <div className="space-y-8">
            {/* Profile Picture and Basic Info */}
            <div className="space-y-6">
                <div className="flex flex-col md:flex-row items-center gap-8 pb-8 border-b">
                    <div className="relative">
                        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-[#1b6b5f] to-[#0f4a42] flex items-center justify-center text-white shadow-lg">
                            {profileForm.avatar ? (
                                <img src={profileForm.avatar} alt="Avatar" className="w-full h-full rounded-full object-cover" />
                            ) : (
                                <UserIcon size={64} />
                            )}
                        </div>
                        <label className="absolute bottom-0 right-0 bg-[#1b6b5f] text-white p-3 rounded-full cursor-pointer hover:bg-[#0f4a42] transition-colors shadow-lg">
                            <Upload size={18} />
                            <input type="file" className="hidden" accept="image/*" onChange={handleAvatarUpload} />
                        </label>
                    </div>

                    <div className="flex-1">
                        <h2 className="text-3xl font-serif text-slate-900 mb-2">{profileForm.name}</h2>
                        <p className="text-slate-600 mb-2">{profileForm.email}</p>
                        {editingProfile && (
                            <div className="space-y-4 mt-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">Full Name</label>
                                    <input
                                        type="text"
                                        value={profileForm.name}
                                        onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-[#1b6b5f]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">Phone</label>
                                    <input
                                        type="tel"
                                        value={profileForm.phone}
                                        onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-[#1b6b5f]"
                                    />
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        onClick={handleUpdateProfile}
                                        disabled={loading}
                                        className="px-6 py-2 bg-[#1b6b5f] text-white rounded-lg hover:bg-[#0f4a42] transition-colors disabled:opacity-50"
                                    >
                                        {loading ? <Loader2 className="inline animate-spin" size={18} /> : 'Save Changes'}
                                    </button>
                                    <button
                                        onClick={() => setEditingProfile(false)}
                                        className="px-6 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        )}
                        {!editingProfile && (
                            <button
                                onClick={() => setEditingProfile(true)}
                                className="mt-4 flex items-center gap-2 px-6 py-2 bg-[#1b6b5f] text-white rounded-lg hover:bg-[#0f4a42] transition-colors"
                            >
                                <Edit2 size={18} /> Edit Profile
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Change Password */}
            <div className="bg-slate-50 p-6 rounded-lg">
                <h3 className="text-xl font-serif text-slate-900 mb-6">Change Password</h3>
                <div className="space-y-4 max-w-md">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Current Password</label>
                        <div className="relative">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                value={passwordForm.current}
                                onChange={(e) => setPasswordForm({ ...passwordForm, current: e.target.value })}
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-[#1b6b5f]"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">New Password</label>
                        <input
                            type={showPassword ? 'text' : 'password'}
                            value={passwordForm.new}
                            onChange={(e) => setPasswordForm({ ...passwordForm, new: e.target.value })}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-[#1b6b5f]"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Confirm New Password</label>
                        <input
                            type={showPassword ? 'text' : 'password'}
                            value={passwordForm.confirm}
                            onChange={(e) => setPasswordForm({ ...passwordForm, confirm: e.target.value })}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-[#1b6b5f]"
                        />
                    </div>
                    <button
                        onClick={handleChangePassword}
                        disabled={loading}
                        className="w-full px-6 py-2 bg-[#1b6b5f] text-white rounded-lg hover:bg-[#0f4a42] transition-colors disabled:opacity-50 mt-6"
                    >
                        {loading ? <Loader2 className="inline animate-spin" size={18} /> : 'Change Password'}
                    </button>
                </div>
            </div>
        </div>
    );
};

// Bookings Tab Component
const BookingsTab = ({ filteredBookings, bookingFilter, setBookingFilter, selectedBooking, setSelectedBooking, handleCancelBooking, loading }) => {
    if (filteredBookings.length === 0) {
        return (
            <div className="text-center py-16">
                <Calendar size={48} className="mx-auto text-slate-300 mb-4" />
                <h3 className="text-xl font-serif text-slate-900 mb-2">No {bookingFilter === 'upcoming' ? 'Upcoming' : bookingFilter === 'past' ? 'Past' : ''} Bookings</h3>
                <p className="text-slate-600">Start exploring and book your next stay</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex gap-3 flex-wrap">
                {['all', 'upcoming', 'past'].map((filter) => (
                    <button
                        key={filter}
                        onClick={() => setBookingFilter(filter)}
                        className={`px-4 py-2 rounded-lg font-medium transition-all ${
                            bookingFilter === filter
                                ? 'bg-[#1b6b5f] text-white'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                    >
                        {filter.charAt(0).toUpperCase() + filter.slice(1)} ({filteredBookings.length})
                    </button>
                ))}
            </div>

            <div className="grid gap-4">
                {filteredBookings.map((booking) => (
                    <motion.div
                        key={booking._id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="border border-slate-200 rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer"
                        onClick={() => setSelectedBooking(selectedBooking?._id === booking._id ? null : booking)}
                    >
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex-1">
                                <h3 className="text-lg font-serif text-slate-900 mb-2">{booking.room?.name}</h3>
                                <div className="flex items-center gap-4 text-sm text-slate-600">
                                    <span className="flex items-center gap-1"><Calendar size={16} /> {new Date(booking.checkInDate).toLocaleDateString()}</span>
                                    <span>—</span>
                                    <span>{new Date(booking.checkOutDate).toLocaleDateString()}</span>
                                    <span className="text-slate-400">({Math.ceil((new Date(booking.checkOutDate) - new Date(booking.checkInDate)) / (1000 * 60 * 60 * 24))} nights)</span>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                                    booking.paymentStatus === 'Completed' ? 'bg-green-100 text-green-700' :
                                    booking.paymentStatus === 'Cancelled' ? 'bg-red-100 text-red-700' :
                                    'bg-yellow-100 text-yellow-700'
                                }`}>
                                    {booking.paymentStatus}
                                </div>
                                <div className="text-2xl font-serif text-[#1b6b5f] mt-2">${booking.totalPrice}</div>
                            </div>
                        </div>

                        <AnimatePresence>
                            {selectedBooking?._id === booking._id && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="mt-6 pt-6 border-t border-slate-200 space-y-4"
                                >
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <p className="text-slate-600 mb-1">Guests</p>
                                            <p className="font-semibold text-slate-900">{booking.guests?.adults} Adults, {booking.guests?.children} Children</p>
                                        </div>
                                        <div>
                                            <p className="text-slate-600 mb-1">Booking ID</p>
                                            <p className="font-semibold text-slate-900">{booking._id.slice(-8)}</p>
                                        </div>
                                    </div>

                                    <div className="flex gap-3 pt-4">
                                        {booking.paymentStatus === 'Completed' && !booking.isCancelled && (
                                            <>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleCancelBooking(booking._id);
                                                    }}
                                                    disabled={loading}
                                                    className="flex-1 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-medium disabled:opacity-50"
                                                >
                                                    Cancel Booking
                                                </button>
                                                <button className="flex-1 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors font-medium">
                                                    Reschedule
                                                </button>
                                            </>
                                        )}
                                        {booking.isCancelled && (
                                            <div className="w-full px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-center font-medium">
                                                This booking is cancelled
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

// Payments Tab Component
const PaymentsTab = ({ payments, invoices, handleDownloadInvoice, loading }) => {
    return (
        <div className="space-y-8">
            <div>
                <h3 className="text-xl font-serif text-slate-900 mb-6">Payment History</h3>
                <div className="space-y-3">
                    {payments.length === 0 ? (
                        <div className="text-center py-8 text-slate-600">No payments yet</div>
                    ) : (
                        payments.map((payment, idx) => (
                            <div key={idx} className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:shadow-md transition-shadow">
                                <div>
                                    <p className="font-semibold text-slate-900">${payment.amount?.toFixed(2) || 'N/A'}</p>
                                    <p className="text-sm text-slate-600">{new Date(payment.date).toLocaleDateString()}</p>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                    payment.status === 'completed' ? 'bg-green-100 text-green-700' :
                                    payment.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                                    'bg-red-100 text-red-700'
                                }`}>
                                    {payment.status?.charAt(0).toUpperCase() + payment.status?.slice(1) || 'Unknown'}
                                </span>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <div className="border-t pt-8">
                <h3 className="text-xl font-serif text-slate-900 mb-6">Invoices & Receipts</h3>
                <div className="space-y-3">
                    {invoices.length === 0 ? (
                        <div className="text-center py-8 text-slate-600">No invoices yet</div>
                    ) : (
                        invoices.map((invoice) => (
                            <div key={invoice.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:shadow-md transition-shadow">
                                <div>
                                    <p className="font-semibold text-slate-900">Invoice #{invoice.id}</p>
                                    <p className="text-sm text-slate-600">${invoice.amount?.toFixed(2)} • {new Date(invoice.date).toLocaleDateString()}</p>
                                </div>
                                <button
                                    onClick={() => handleDownloadInvoice(invoice)}
                                    className="flex items-center gap-2 px-4 py-2 bg-[#1b6b5f] text-white rounded-lg hover:bg-[#0f4a42] transition-colors"
                                >
                                    <Download size={16} /> Download
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <div className="border-t pt-8">
                <h3 className="text-xl font-serif text-slate-900 mb-6">Saved Payment Methods</h3>
                <div className="bg-slate-50 p-6 rounded-lg text-center">
                    <p className="text-slate-600 mb-4">No saved payment methods yet</p>
                    <button className="px-6 py-2 bg-[#1b6b5f] text-white rounded-lg hover:bg-[#0f4a42] transition-colors">
                        Add Payment Method
                    </button>
                </div>
            </div>
        </div>
    );
};

// Wishlist Tab Component
const WishlistTab = ({ wishlist, handleToggleWishlist, handleQuickRebook, loading }) => {
    return (
        <div>
            <h3 className="text-xl font-serif text-slate-900 mb-6">My Wishlist</h3>
            {wishlist.length === 0 ? (
                <div className="text-center py-16">
                    <Heart size={48} className="mx-auto text-slate-300 mb-4" />
                    <p className="text-slate-600 mb-6">Your wishlist is empty. Start adding your favorite rooms!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {wishlist.map((room) => (
                        <motion.div
                            key={room._id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="border border-slate-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
                        >
                            {room.images?.[0] && (
                                <div className="h-48 overflow-hidden bg-slate-200">
                                    <img src={room.images[0]} alt={room.name} className="w-full h-full object-cover" />
                                </div>
                            )}
                            <div className="p-4">
                                <h4 className="font-serif text-lg text-slate-900 mb-2">{room.name}</h4>
                                <p className="text-sm text-slate-600 mb-4">${room.pricePerNight}/night</p>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleQuickRebook(room)}
                                        className="flex-1 px-4 py-2 bg-[#1b6b5f] text-white rounded-lg hover:bg-[#0f4a42] transition-colors font-medium"
                                    >
                                        Book Now
                                    </button>
                                    <button
                                        onClick={() => handleToggleWishlist(room._id)}
                                        className="px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                                    >
                                        <Heart size={18} fill="currentColor" />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
};

// Reviews Tab Component
const ReviewsTab = ({ reviews, bookings, writingReview, setWritingReview, reviewForm, setReviewForm, handleSubmitReview, handleDeleteReview, loading }) => {
    const bookingsEligibleForReview = bookings.filter(b => {
        const hasReview = reviews.some(r => r.bookingId === b._id);
        return !hasReview && new Date(b.checkOutDate) < new Date() && !b.isCancelled;
    });

    return (
        <div className="space-y-8">
            {bookingsEligibleForReview.length > 0 && (
                <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
                    <h4 className="font-semibold text-blue-900 mb-4">You can review {bookingsEligibleForReview.length} stay(s)</h4>
                    <div className="space-y-3">
                        {bookingsEligibleForReview.map((booking) => (
                            <button
                                key={booking._id}
                                onClick={() => setWritingReview(booking._id)}
                                className="w-full text-left p-4 bg-white border border-blue-200 rounded-lg hover:shadow-md transition-shadow"
                            >
                                <p className="font-semibold text-slate-900">{booking.room?.name}</p>
                                <p className="text-sm text-slate-600">Stayed {new Date(booking.checkInDate).toLocaleDateString()}</p>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <div>
                <h3 className="text-xl font-serif text-slate-900 mb-6">Your Reviews</h3>
                {reviews.length === 0 ? (
                    <div className="text-center py-12 text-slate-600">
                        <Star size={40} className="mx-auto text-slate-300 mb-4" />
                        <p>No reviews yet. Share your experience!</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {reviews.map((review) => (
                            <div key={review._id} className="p-4 border border-slate-200 rounded-lg">
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex gap-1">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} size={16} className={i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300'} />
                                        ))}
                                    </div>
                                    <button
                                        onClick={() => handleDeleteReview(review._id)}
                                        disabled={loading}
                                        className="text-red-600 hover:text-red-700 disabled:opacity-50"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                                <p className="text-slate-700">{review.comment}</p>
                                <p className="text-xs text-slate-500 mt-3">{new Date(review.createdAt).toLocaleDateString()}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <AnimatePresence>
                {writingReview && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="border-2 border-[#1b6b5f] rounded-lg p-6"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h4 className="font-serif text-lg text-slate-900">Write Your Review</h4>
                            <button onClick={() => setWritingReview(null)} className="text-slate-500 hover:text-slate-700">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Rating</label>
                                <div className="flex gap-2">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                                            className="text-3xl transition-transform hover:scale-110"
                                        >
                                            <Star
                                                size={28}
                                                className={star <= reviewForm.rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300'}
                                            />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Your Review</label>
                                <textarea
                                    value={reviewForm.comment}
                                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                                    maxLength={500}
                                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:border-[#1b6b5f] resize-none"
                                    rows={5}
                                    placeholder="Share your experience..."
                                />
                                <p className="text-xs text-slate-500 mt-2">{reviewForm.comment.length}/500</p>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => handleSubmitReview(writingReview)}
                                    disabled={loading}
                                    className="flex-1 px-6 py-2 bg-[#1b6b5f] text-white rounded-lg hover:bg-[#0f4a42] transition-colors disabled:opacity-50 font-medium"
                                >
                                    {loading ? <Loader2 className="inline animate-spin" size={18} /> : 'Submit Review'}
                                </button>
                                <button
                                    onClick={() => setWritingReview(null)}
                                    className="flex-1 px-6 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

// Notifications Tab Component
const NotificationsTab = ({ notifications, notificationPrefs, setNotificationPrefs, handleUpdateNotificationPrefs, handleClearNotifications, loading }) => {
    return (
        <div className="space-y-8">
            <div>
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-serif text-slate-900">Recent Notifications</h3>
                    {notifications.length > 0 && (
                        <button
                            onClick={handleClearNotifications}
                            className="text-sm text-slate-600 hover:text-slate-900"
                        >
                            Clear All
                        </button>
                    )}
                </div>

                {notifications.length === 0 ? (
                    <div className="text-center py-12 text-slate-600">
                        <Bell size={40} className="mx-auto text-slate-300 mb-4" />
                        <p>No notifications yet</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {notifications.map((notif, idx) => (
                            <div key={idx} className="p-4 border border-slate-200 rounded-lg flex items-start gap-3">
                                <div className="w-2 h-2 rounded-full bg-[#1b6b5f] mt-2 flex-shrink-0" />
                                <div>
                                    <p className="font-medium text-slate-900">{notif.title}</p>
                                    <p className="text-sm text-slate-600">{notif.message}</p>
                                    <p className="text-xs text-slate-500 mt-2">{new Date(notif.createdAt).toLocaleDateString()}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="border-t pt-8">
                <h3 className="text-xl font-serif text-slate-900 mb-6">Notification Preferences</h3>
                <div className="space-y-4 max-w-md">
                    {[
                        { key: 'bookingUpdates', label: 'Booking Updates', desc: 'Get notified about booking confirmations and changes' },
                        { key: 'offers', label: 'Offers & Discounts', desc: 'Receive exclusive offers and discounts' },
                        { key: 'checkInReminders', label: 'Check-in Reminders', desc: 'Get reminded before your check-in' },
                        { key: 'reviews', label: 'Review Requests', desc: 'Be asked to review your stay' },
                        { key: 'email', label: 'Email Notifications', desc: 'Receive notifications via email' }
                    ].map(({ key, label, desc }) => (
                        <label key={key} className="flex items-start gap-3 p-3 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors">
                            <input
                                type="checkbox"
                                checked={notificationPrefs[key]}
                                onChange={(e) => setNotificationPrefs({ ...notificationPrefs, [key]: e.target.checked })}
                                className="mt-1 w-4 h-4 rounded border-slate-300 text-[#1b6b5f] focus:ring-[#1b6b5f]"
                            />
                            <div>
                                <p className="font-medium text-slate-900">{label}</p>
                                <p className="text-sm text-slate-600">{desc}</p>
                            </div>
                        </label>
                    ))}

                    <button
                        onClick={handleUpdateNotificationPrefs}
                        disabled={loading}
                        className="w-full mt-6 px-6 py-3 bg-[#1b6b5f] text-white rounded-lg hover:bg-[#0f4a42] transition-colors disabled:opacity-50 font-medium"
                    >
                        {loading ? <Loader2 className="inline animate-spin" size={18} /> : 'Save Preferences'}
                    </button>
                </div>
            </div>
        </div>
    );
};

// Settings Tab Component
const SettingsTab = ({ settings, setSettings, loading }) => {
    return (
        <div className="space-y-8 max-w-2xl">
            <div>
                <h3 className="text-xl font-serif text-slate-900 mb-6">Account Settings</h3>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-3">Language</label>
                        <select
                            value={settings.language}
                            onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-[#1b6b5f]"
                        >
                            <option value="en">English</option>
                            <option value="es">Spanish</option>
                            <option value="fr">French</option>
                            <option value="de">German</option>
                        </select>
                    </div>
                </div>
            </div>

            <div className="border-t pt-8">
                <h3 className="text-xl font-serif text-slate-900 mb-6">Privacy & Security</h3>
                <div className="space-y-4">
                    <label className="flex items-center gap-3 p-4 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors">
                        <input
                            type="checkbox"
                            checked={settings.privateProfile}
                            onChange={(e) => setSettings({ ...settings, privateProfile: e.target.checked })}
                            className="w-4 h-4 rounded border-slate-300 text-[#1b6b5f]"
                        />
                        <div>
                            <p className="font-medium text-slate-900">Private Profile</p>
                            <p className="text-sm text-slate-600">Hide your profile from other users</p>
                        </div>
                    </label>

                    <label className="flex items-center gap-3 p-4 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors">
                        <input
                            type="checkbox"
                            checked={settings.emailSubscription}
                            onChange={(e) => setSettings({ ...settings, emailSubscription: e.target.checked })}
                            className="w-4 h-4 rounded border-slate-300 text-[#1b6b5f]"
                        />
                        <div>
                            <p className="font-medium text-slate-900">Marketing Emails</p>
                            <p className="text-sm text-slate-600">Receive emails about new features and updates</p>
                        </div>
                    </label>
                </div>
            </div>

            <div className="border-t pt-8">
                <h3 className="text-xl font-serif text-slate-900 mb-6">Danger Zone</h3>
                <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                    <h4 className="font-semibold text-red-900 mb-2">Delete Account</h4>
                    <p className="text-sm text-red-800 mb-4">Permanently delete your account and all associated data. This action cannot be undone.</p>
                    <button className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium">
                        Delete Account
                    </button>
                </div>
            </div>
        </div>
    );
};

export default UserDashboard;
