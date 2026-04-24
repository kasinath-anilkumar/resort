import axios from 'axios';
import {
    BedDouble,
    CalendarCheck,
    Check,
    Edit,
    ImagePlus,
    LayoutDashboard,
    Loader2,
    Package,
    Settings,
    Star,
    Trash2,
    TrendingUp,
    Users,
    X
} from 'lucide-react';
import React, { useContext, useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { AuthContext } from '../context/AuthContext';

const emptyRoomForm = {
    name: '',
    type: '',
    description: '',
    pricePerNight: 0,
    maxGuests: 2,
    extraGuestLimit: 0,
    extraGuestCharge: 0,
    bedSize: 'King',
    roomSize: 400,
    totalRooms: 1,
    amenities: [],
    customAmenities: '',
    images: [],
    categorizedImages: {
        morningLight: [],
        roomDetails: [],
        outdoorCalm: []
    },
    availability: true
};

const emptyCategoryForm = {
    name: '',
    description: ''
};

const emptyAmenityForm = {
    name: '',
    description: '',
    icon: ''
};

const emptyPackageForm = {
    name: '',
    description: '',
    price: 0,
    duration: '',
    image: 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1000&q=80',
    highlights: [],
    amenities: [],
    capacity: 1,
    availability: true,
    discount: 0
};

const apiUrl = import.meta.env.VITE_API_URL;

const normalizeAmenities = (value) => {
    if (Array.isArray(value)) return value.map((item) => item.trim()).filter(Boolean);
    return String(value || '').split(',').map((item) => item.trim()).filter(Boolean);
};

const AdminDashboard = () => {
    const { user } = useContext(AuthContext);
    const [activeTab, setActiveTab] = useState('Overview');
    const [stats, setStats] = useState(null);
    const [rooms, setRooms] = useState([]);
    const [roomTypes, setRoomTypes] = useState([]);
    const [amenities, setAmenities] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [users, setUsers] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploadingMain, setUploadingMain] = useState(false);
    const [uploadingMorningLight, setUploadingMorningLight] = useState(false);
    const [uploadingRoomDetails, setUploadingRoomDetails] = useState(false);
    const [uploadingOutdoorCalm, setUploadingOutdoorCalm] = useState(false);
    const [editingRoom, setEditingRoom] = useState(null);
    const [editingType, setEditingType] = useState(null);
    const [editingAmenity, setEditingAmenity] = useState(null);
    const [roomForm, setRoomForm] = useState(emptyRoomForm);
    const [typeForm, setTypeForm] = useState(emptyCategoryForm);
    const [amenityForm, setAmenityForm] = useState(emptyAmenityForm);
    const [editingPackage, setEditingPackage] = useState(null);
    const [packageForm, setPackageForm] = useState(emptyPackageForm);
    const [resortSettings, setResortSettings] = useState({
        gstPercent: 0, serviceCharge: 0, cleaningFee: 0, childPrice: 0,
        weekendMarkupPercent: 0, minStayNights: 1, maxStayNights: 30, earlyCheckInFee: 0, lateCheckOutFee: 0,
        advancePercentage: 100, allowPartialPayment: false, payAtProperty: true,
        cancellationPolicy: '', refundRules: '', bookingCutoffHours: 0,
        childAgeLimit: 12
    });
    const [savingSettings, setSavingSettings] = useState(false);

    // Check if user is admin
    if (!user || !user.isAdmin) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#f7faf8]">
                <div className="text-center">
                    <h2 className="text-2xl font-semibold text-slate-950 mb-4">Access Denied</h2>
                    <p className="text-slate-600 mb-6">You need admin privileges to access this page.</p>
                    <a href="/login" className="bg-[#1b6b5f] text-white px-6 py-3 rounded-lg hover:bg-[#15564d] transition-colors">
                        Login as Admin
                    </a>
                </div>
            </div>
        );
    }

    useEffect(() => {
        if (user && user.token && user.isAdmin) {
            fetchAdminData();
        } else {
            setLoading(false);
        }
    }, [user]);

    const authConfig = useMemo(() => {
        if (!user || !user.token) {
            console.warn('No user or token found:', { user: user?.email, hasToken: !!user?.token });
            return {};
        }
        console.log('Auth config created for user:', user.email, 'isAdmin:', user.isAdmin);
        return { headers: { Authorization: `Bearer ${user.token}` } };
    }, [user]);

    const fetchAdminData = async () => {
        setLoading(true);
        try {
            // Public endpoints (no auth required)
            const [roomsRes, typesRes, amenitiesRes, packagesRes] = await Promise.all([
                axios.get(`${apiUrl}/rooms`),
                axios.get(`${apiUrl}/room-types`),
                axios.get(`${apiUrl}/amenities`),
                axios.get(`${apiUrl}/packages`)
            ]);

            setRooms(roomsRes.data);
            setRoomTypes(typesRes.data);
            setAmenities(amenitiesRes.data);
            setPackages(packagesRes.data);

            // Admin-only endpoints (require auth)
            try {
                const [statsRes, bookingsRes, usersRes, reviewsRes] = await Promise.all([
                    axios.get(`${apiUrl}/admin/stats`, authConfig),
                    axios.get(`${apiUrl}/bookings`, authConfig),
                    axios.get(`${apiUrl}/users`, authConfig),
                    axios.get(`${apiUrl}/reviews`, authConfig)
                ]);

                setStats(statsRes.data);
                setBookings(bookingsRes.data);
                setUsers(usersRes.data);
                setReviews(reviewsRes.data);
            } catch (adminError) {
                console.error('Admin API Error:', adminError.response?.data || adminError.message);
                const status = adminError.response?.status;
                toast.error(`Admin data failed (${status || 'Network Error'}). Check if you are still logged in as Admin.`);
            }

            if (!roomForm.type && typesRes.data.length > 0) {
                setRoomForm((prev) => ({ ...prev, type: typesRes.data[0].name }));
            }

            fetchSettings();
        } catch (error) {
            console.error('Failed to fetch public data:', error);
            toast.error('Failed to load resort data');
        } finally {
            setLoading(false);
        }
    };

    const fetchSettings = async () => {
        try {
            const { data } = await axios.get(`${apiUrl}/settings`);
            setResortSettings(data);
        } catch (error) {
            console.error('Failed to fetch settings:', error);
        }
    };

    const updateSettings = async (e) => {
        e.preventDefault();
        setSavingSettings(true);
        try {
            const settingsPayload = {
                gstPercent: Number(resortSettings.gstPercent),
                serviceCharge: Number(resortSettings.serviceCharge),
                cleaningFee: Number(resortSettings.cleaningFee),
                childPrice: Number(resortSettings.childPrice),
                weekendMarkupPercent: Number(resortSettings.weekendMarkupPercent),
                minStayNights: Number(resortSettings.minStayNights),
                maxStayNights: Number(resortSettings.maxStayNights),
                earlyCheckInFee: Number(resortSettings.earlyCheckInFee),
                lateCheckOutFee: Number(resortSettings.lateCheckOutFee),
                advancePercentage: Number(resortSettings.advancePercentage),
                allowPartialPayment: Boolean(resortSettings.allowPartialPayment),
                payAtProperty: Boolean(resortSettings.payAtProperty),
                cancellationPolicy: resortSettings.cancellationPolicy || '',
                refundRules: resortSettings.refundRules || '',
                bookingCutoffHours: Number(resortSettings.bookingCutoffHours),
                childAgeLimit: Number(resortSettings.childAgeLimit)
            };
            await axios.put(`${apiUrl}/settings`, settingsPayload, authConfig);
            toast.success('Settings updated successfully');
        } catch (error) {
            console.error('Failed to update settings:', error);
            toast.error('Failed to update settings');
        } finally {
            setSavingSettings(false);
        }
    };

    const resetRoomForm = () => {
        setEditingRoom(null);
        setRoomForm({ ...emptyRoomForm, type: roomTypes[0]?.name || '' });
    };

    const resetTypeForm = () => {
        setEditingType(null);
        setTypeForm(emptyCategoryForm);
    };

    const resetAmenityForm = () => {
        setEditingAmenity(null);
        setAmenityForm(emptyAmenityForm);
    };

    const handleRoomSubmit = async (e) => {
        e.preventDefault();
        const customAmenities = normalizeAmenities(roomForm.customAmenities);
        const payload = {
            name: roomForm.name,
            type: roomForm.type,
            description: roomForm.description,
            pricePerNight: Number(roomForm.pricePerNight),
            maxGuests: Number(roomForm.maxGuests),
            extraGuestLimit: Math.max(0, Number(roomForm.extraGuestLimit) || 0),
            extraGuestCharge: Math.max(0, Number(roomForm.extraGuestCharge) || 0),
            bedSize: roomForm.bedSize,
            roomSize: Number(roomForm.roomSize),
            totalRooms: Math.max(1, Number(roomForm.totalRooms) || 1),
            amenities: Array.from(new Set([...(roomForm.amenities || []), ...customAmenities])),
            images: roomForm.images,
            categorizedImages: roomForm.categorizedImages,
            availability: Boolean(roomForm.availability),
            allowExtraGuests: true
        };

        try {
            if (editingRoom) {
                await axios.put(`${apiUrl}/rooms/${editingRoom._id}`, payload, authConfig);
                toast.success('Room updated');
            } else {
                await axios.post(`${apiUrl}/rooms`, payload, authConfig);
                toast.success('Room created');
            }

            resetRoomForm();
            fetchAdminData();
        } catch (error) {
            const errorMsg = error.response?.data?.message || 'Room action failed';
            toast.error(errorMsg);
            console.error('Room action error detailed:', {
                message: error.message,
                response: error.response?.data,
                status: error.response?.status
            });
        }
    };

    const handleRoomTypeSubmit = async (e) => {
        e.preventDefault();
        const payload = {
            name: typeForm.name,
            description: typeForm.description
        };

        try {
            if (editingType) {
                await axios.put(`${apiUrl}/room-types/${editingType._id}`, payload, authConfig);
                toast.success('Category updated');
            } else {
                await axios.post(`${apiUrl}/room-types`, payload, authConfig);
                toast.success('Category created');
            }

            resetTypeForm();
            fetchAdminData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Category action failed');
        }
    };

    const handleAmenitySubmit = async (e) => {
        e.preventDefault();
        const payload = {
            name: amenityForm.name,
            description: amenityForm.description,
            icon: amenityForm.icon
        };

        try {
            if (editingAmenity) {
                await axios.put(`${apiUrl}/amenities/${editingAmenity._id}`, payload, authConfig);
                toast.success('Amenity updated');
            } else {
                await axios.post(`${apiUrl}/amenities`, payload, authConfig);
                toast.success('Amenity created');
            }

            resetAmenityForm();
            fetchAdminData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Amenity action failed');
        }
    };

    const handleImageUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        const formData = new FormData();
        files.forEach((file) => formData.append('images', file));

        setUploadingMain(true);
        try {
            const { data } = await axios.post(`${apiUrl}/upload`, formData, {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            });
            setRoomForm((prev) => ({ ...prev, images: [...prev.images, ...data.urls] }));
            toast.success('Images uploaded');
        } catch (error) {
            toast.error('Image upload failed');
        } finally {
            setUploadingMain(false);
        }
    };

    const handleCategorizedUpload = async (e, category) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        const formData = new FormData();
        files.forEach((file) => formData.append('images', file));

        // Set the appropriate uploading state
        const setUploadingState = {
            morningLight: setUploadingMorningLight,
            roomDetails: setUploadingRoomDetails,
            outdoorCalm: setUploadingOutdoorCalm
        }[category];

        if (setUploadingState) {
            setUploadingState(true);
        }

        try {
            const { data } = await axios.post(`${apiUrl}/upload`, formData, {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            });
            setRoomForm((prev) => ({
                ...prev,
                categorizedImages: {
                    ...prev.categorizedImages,
                    [category]: [...prev.categorizedImages[category], ...data.urls]
                }
            }));
            toast.success(`${category} images uploaded`);
        } catch (error) {
            toast.error('Image upload failed');
        } finally {
            if (setUploadingState) {
                setUploadingState(false);
            }
        }
    };

    const handleCategorizedRemove = (category, index) => {
        setRoomForm((prev) => ({
            ...prev,
            categorizedImages: {
                ...prev.categorizedImages,
                [category]: prev.categorizedImages[category].filter((_, i) => i !== index)
            }
        }));
    };

    const editRoom = (room) => {
        setEditingRoom(room);
        setRoomForm({
            name: room.name || '',
            type: room.type || roomTypes[0]?.name || '',
            description: room.description || '',
            pricePerNight: room.pricePerNight || 0,
            maxGuests: room.maxGuests || 2,
            extraGuestLimit: Math.max(0, Number(room.extraGuestLimit) || 0),
            extraGuestCharge: Math.max(0, Number(room.extraGuestCharge) || 0),
            bedSize: room.bedSize || 'King',
            roomSize: room.roomSize || 400,
            totalRooms: room.totalRooms || 1,
            amenities: room.amenities || [],
            customAmenities: '',
            images: room.images || [],
            categorizedImages: room.categorizedImages || { morningLight: [], roomDetails: [], outdoorCalm: [] },
            availability: room.availability !== false
        });
        setActiveTab('Room Inventory');
    };

    const editCategory = (type) => {
        setEditingType(type);
        setTypeForm({
            name: type.name || '',
            description: type.description || ''
        });
        setActiveTab('Room Management');
    };

    const editAmenity = (amenity) => {
        setEditingAmenity(amenity);
        setAmenityForm({
            name: amenity.name || '',
            description: amenity.description || '',
            icon: amenity.icon || ''
        });
        setActiveTab('Room Management');
    };

    const deleteRoom = async (id) => {
        if (!window.confirm('Delete this room?')) return;
        try {
            await axios.delete(`${apiUrl}/rooms/${id}`, authConfig);
            toast.success('Room deleted');
            fetchAdminData();
        } catch (error) {
            toast.error('Delete failed');
        }
    };

    const deleteRoomType = async (id) => {
        if (!window.confirm('Delete this category? Rooms using it may be affected.')) return;
        try {
            await axios.delete(`${apiUrl}/room-types/${id}`, authConfig);
            toast.success('Category deleted');
            fetchAdminData();
        } catch (error) {
            toast.error('Failed to delete category');
        }
    };

    const deleteAmenity = async (id) => {
        if (!window.confirm('Delete this amenity? Rooms already using it will keep the text until edited.')) return;
        try {
            await axios.delete(`${apiUrl}/amenities/${id}`, authConfig);
            toast.success('Amenity deleted');
            fetchAdminData();
        } catch (error) {
            toast.error('Failed to delete amenity');
        }
    };

    const deleteUser = async (id) => {
        if (!window.confirm('Delete this user?')) return;
        try {
            await axios.delete(`${apiUrl}/users/${id}`, authConfig);
            toast.success('User removed');
            fetchAdminData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Delete failed');
        }
    };

    const handleReviewAction = async (id, isApproved) => {
        try {
            await axios.put(`${apiUrl}/reviews/${id}/approve`, { isApproved }, authConfig);
            toast.success(isApproved ? 'Review approved' : 'Review rejected');
            fetchAdminData();
        } catch (error) {
            toast.error('Review update failed');
        }
    };

    const handleCancelBooking = async (bookingId) => {
        if (!window.confirm('Are you sure you want to cancel this booking?')) return;
        
        // Verify user is admin
        if (!user || !user.isAdmin) {
            console.error('User is not admin:', { user: user?.email, isAdmin: user?.isAdmin });
            toast.error('Only admins can cancel bookings');
            return;
        }

        // Verify token exists
        if (!user.token) {
            console.error('No token found');
            toast.error('Session expired. Please log in again.');
            return;
        }

        try {
            console.log('Cancelling booking:', {
                bookingId,
                userEmail: user.email,
                isAdmin: user.isAdmin
            });

            const response = await axios.put(
                `${apiUrl}/bookings/${bookingId}/cancel`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${user.token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            console.log('Cancel response:', response.data);
            toast.success('Booking cancelled successfully');
            fetchAdminData();
        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message;
            const status = error.response?.status;

            console.error('Cancel booking error:', {
                status,
                message: errorMsg,
                fullError: error.response?.data
            });

            // Specific error messages
            if (status === 401) {
                toast.error('Unauthorized: Please log in as an admin');
            } else if (status === 403) {
                toast.error('Forbidden: You do not have permission to cancel bookings');
            } else if (status === 404) {
                toast.error('Booking not found');
            } else {
                toast.error(errorMsg || 'Failed to cancel booking');
            }
        }
    };

    const handleRefundBooking = async (bookingId) => {
        if (!window.confirm('Are you sure you want to process a refund for this booking?')) return;

        // Verify user is admin
        if (!user || !user.isAdmin) {
            console.error('User is not admin:', { user: user?.email, isAdmin: user?.isAdmin });
            toast.error('Only admins can process refunds');
            return;
        }

        // Verify token exists
        if (!user.token) {
            console.error('No token found');
            toast.error('Session expired. Please log in again.');
            return;
        }

        try {
            console.log('Processing refund for booking:', {
                bookingId,
                userEmail: user.email,
                isAdmin: user.isAdmin
            });

            const response = await axios.post(
                `${apiUrl}/payments/refund`,
                { bookingId },
                {
                    headers: {
                        Authorization: `Bearer ${user.token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            console.log('Refund response:', response.data);
            toast.success('Refund processed successfully');
            fetchAdminData();
        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message;
            const status = error.response?.status;

            console.error('Refund booking error:', {
                status,
                message: errorMsg,
                fullError: error.response?.data
            });

            // Specific error messages
            if (status === 401) {
                toast.error('Unauthorized: Please log in as an admin');
            } else if (status === 403) {
                toast.error('Forbidden: You do not have permission to process refunds');
            } else if (status === 404) {
                toast.error('Booking not found');
            } else if (status === 400) {
                toast.error(errorMsg || 'Cannot refund this booking');
            } else {
                toast.error(errorMsg || 'Failed to process refund');
            }
        }
    };

    const handlePackageSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingPackage) {
                await axios.put(`${apiUrl}/packages/${editingPackage._id}`, packageForm, authConfig);
                toast.success('Package updated successfully');
            } else {
                await axios.post(`${apiUrl}/packages`, packageForm, authConfig);
                toast.success('Package created successfully');
            }
            fetchAdminData();
            setEditingPackage(null);
            setPackageForm({ ...emptyPackageForm });
        } catch (error) {
            toast.error('Failed to save package');
            console.error('Package error:', error);
        }
    };

    const handleDeletePackage = async (packageId) => {
        if (!window.confirm('Are you sure you want to delete this package?')) return;
        try {
            await axios.delete(`${apiUrl}/packages/${packageId}`, authConfig);
            toast.success('Package deleted successfully');
            fetchAdminData();
        } catch (error) {
            toast.error('Failed to delete package');
        }
    };

    const toggleAmenity = (amenity) => {
        setRoomForm((prev) => ({
            ...prev,
            amenities: prev.amenities.includes(amenity)
                ? prev.amenities.filter((item) => item !== amenity)
                : [...prev.amenities, amenity]
        }));
    };

    if (loading && !stats) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#f7faf8]">
                <Loader2 className="animate-spin text-[#1b6b5f]" size={48} />
            </div>
        );
    }

    const navItems = [
        { id: 'Overview', icon: LayoutDashboard },
        { id: 'Room Inventory', icon: BedDouble },
        { id: 'Room Management', icon: Check },
        { id: 'Bookings', icon: CalendarCheck },
        { id: 'Packages', icon: Package },
        { id: 'Users', icon: Users },
        { id: 'Reviews', icon: Star },
        { id: 'Settings', icon: Settings }
    ];

    return (
        <div className="flex min-h-screen pt-[112px] bg-[#f7faf8] text-slate-900">
            <aside className="w-64 border-r border-slate-200 bg-white shadow-sm flex-shrink-0 sticky top-[112px] h-[calc(100vh-112px)] overflow-y-auto z-10">
                <div className="p-6 border-b border-slate-200">
                    <div>
                        <p className="text-sm font-bold uppercase text-[#1b6b5f]">Admin</p>
                    </div>
                </div>
                <nav className="p-3">
                    {navItems.map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => setActiveTab(item.id)}
                            className={`mb-2 flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-bold uppercase transition ${activeTab === item.id
                                ? 'bg-[#1b6b5f] text-white'
                                : 'text-slate-600 hover:bg-[#e4fff6] hover:text-[#1b6b5f]'
                                }`}
                        >
                            <item.icon size={18} />
                            {item.id}
                        </button>
                    ))}
                </nav>
            </aside>

            <main className="flex-1 flex flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto p-6">
                    <div className="max-w-full">
                        {activeTab === 'Overview' && stats && (
                            <>
                                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                                    <StatCard icon={<TrendingUp />} label="Revenue" value={`$${stats.totalRevenue}`} />
                                    <StatCard icon={<CalendarCheck />} label="Bookings" value={stats.totalBookings} />
                                    <StatCard icon={<BedDouble />} label="Room Units" value={stats.totalRooms} />
                                    <StatCard icon={<Users />} label="Guests" value={stats.totalUsers} />
                                </div>
                                <Panel title="Recent Bookings" subtitle="Latest reservations and payment status.">
                                    <DataTable
                                        headers={['Guest', 'Room', 'Total', 'Status']}
                                        rows={stats.recentBookings.map((booking) => [
                                            booking.user?.name || 'Guest',
                                            booking.room?.name || 'Room',
                                            `$${booking.totalPrice}`,
                                            <StatusBadge key={booking._id} status={booking.paymentStatus} />
                                        ])}
                                    />
                                </Panel>
                            </>
                        )}

                        {activeTab === 'Room Inventory' && (
                            <div className="flex flex-col gap-8">
                                <div className="space-y-6">
                                    <Panel title={editingRoom ? 'Edit Room' : 'Create Room'} subtitle="Create sellable room listings and attach inventory units.">
                                        <form onSubmit={handleRoomSubmit} className="space-y-4">
                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                                <FormField label="Room name" value={roomForm.name} onChange={(value) => setRoomForm({ ...roomForm, name: value })} />
                                                <div>
                                                    <label className="mb-2 block text-xs font-bold uppercase text-slate-500">Category</label>
                                                    <select
                                                        value={roomForm.type}
                                                        onChange={(e) => setRoomForm({ ...roomForm, type: e.target.value })}
                                                        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#1b6b5f]"
                                                        required
                                                    >
                                                        <option value="">Select category</option>
                                                        {roomTypes.map((type) => (
                                                            <option key={type._id} value={type.name}>{type.name}</option>
                                                        ))}
                                                    </select>
                                                </div>

                                                <FormField label="Price/Night" type="number" value={roomForm.pricePerNight} onChange={(value) => setRoomForm({ ...roomForm, pricePerNight: value })} />
                                                <FormField label="Base Guests (Included in Price)" type="number" value={roomForm.maxGuests} onChange={(value) => setRoomForm({ ...roomForm, maxGuests: value })} />
                                                <FormField label="Additional Guest Limit" type="number" value={roomForm.extraGuestLimit} onChange={(value) => setRoomForm({ ...roomForm, extraGuestLimit: value })} />
                                                <FormField label="Additional Guest Price (₹)" type="number" value={roomForm.extraGuestCharge} onChange={(value) => setRoomForm({ ...roomForm, extraGuestCharge: value })} />
                                                <FormField label="Room units" type="number" value={roomForm.totalRooms} onChange={(value) => setRoomForm({ ...roomForm, totalRooms: value })} />

                                                <div>
                                                    <label className="mb-2 block text-xs font-bold uppercase text-slate-500">Bed Size</label>
                                                    <select
                                                        value={roomForm.bedSize}
                                                        onChange={(e) => setRoomForm({ ...roomForm, bedSize: e.target.value })}
                                                        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#1b6b5f]"
                                                    >
                                                        <option value="Single">Single</option>
                                                        <option value="Double">Double</option>
                                                        <option value="Queen">Queen</option>
                                                        <option value="King">King</option>
                                                        <option value="Twin">Twin</option>
                                                        <option value="California King">California King</option>
                                                    </select>
                                                </div>
                                                <FormField label="Room Size (sq ft)" type="number" value={roomForm.roomSize} onChange={(value) => setRoomForm({ ...roomForm, roomSize: value })} />

                                            </div>
                                            <div>
                                                <label className="mb-2 block text-xs font-bold uppercase text-slate-500">Description</label>
                                                <textarea
                                                    value={roomForm.description}
                                                    onChange={(e) => setRoomForm({ ...roomForm, description: e.target.value })}
                                                    className="h-24 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#1b6b5f]"
                                                    required
                                                />
                                            </div>
                                            <div>
                                                <label className="mb-2 block text-xs font-bold uppercase text-slate-500">Resort amenities for this room</label>
                                                <div className="flex flex-wrap gap-2">
                                                    {amenities.length ? amenities.map((amenity) => (
                                                        <button
                                                            key={amenity._id}
                                                            type="button"
                                                            onClick={() => toggleAmenity(amenity.name)}
                                                            className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${roomForm.amenities.includes(amenity.name)
                                                                ? 'border-[#1b6b5f] bg-[#e4fff6] text-[#1b6b5f]'
                                                                : 'border-slate-200 bg-white text-slate-600'
                                                                }`}
                                                        >
                                                            {amenity.name}
                                                        </button>
                                                    )) : (
                                                        <p className="text-sm text-slate-500">Add resort amenities in Room Management, then select them here.</p>
                                                    )}
                                                </div>
                                            </div>
                                            <FormField label="Extra amenities" value={roomForm.customAmenities} onChange={(value) => setRoomForm({ ...roomForm, customAmenities: value })} placeholder="Fireplace, Butler service" required={false} />
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <div className="flex items-center rounded-lg border border-slate-200 bg-[#e4fff6] px-4 py-3 text-sm font-semibold text-[#1b6b5f]">
                                                    Additional guests are enabled.
                                                </div>
                                                <label className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700">
                                                    Available for booking
                                                    <input
                                                        type="checkbox"
                                                        checked={roomForm.availability}
                                                        onChange={(e) => setRoomForm({ ...roomForm, availability: e.target.checked })}
                                                        className="h-5 w-5 rounded border-slate-300 text-[#1b6b5f] accent-[#1b6b5f]"
                                                    />
                                                </label>
                                            </div>
                                            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">

                                                {/* TITLE */}
                                                <p className="text-lg font-semibold text-slate-800">
                                                    Gallery Images
                                                </p>

                                                {/* MAIN IMAGE */}
                                                <div className="w-full">
                                                    <ImageManager
                                                        label="Main Gallery"
                                                        images={roomForm.images}
                                                        uploading={uploadingMain}
                                                        onUpload={handleImageUpload}
                                                        onRemove={(index) =>
                                                            setRoomForm({
                                                                ...roomForm,
                                                                images: roomForm.images.filter((_, i) => i !== index),
                                                            })
                                                        }
                                                        
                                                    />
                                                </div>

                                                {/* CATEGORY GRID */}
                                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                                    <ImageManager
                                                        label="Morning Light"
                                                        images={roomForm.categorizedImages.morningLight}
                                                        uploading={uploadingMorningLight}
                                                        onUpload={(e) => handleCategorizedUpload(e, 'morningLight')}
                                                        onRemove={(index) => handleCategorizedRemove('morningLight', index)}
                                                    />

                                                    <ImageManager
                                                        label="Room Details"
                                                        images={roomForm.categorizedImages.roomDetails}
                                                        uploading={uploadingRoomDetails}
                                                        onUpload={(e) => handleCategorizedUpload(e, 'roomDetails')}
                                                        onRemove={(index) => handleCategorizedRemove('roomDetails', index)}
                                                    />

                                                    <ImageManager
                                                        label="Outdoor Calm"
                                                        images={roomForm.categorizedImages.outdoorCalm}
                                                        uploading={uploadingOutdoorCalm}
                                                        onUpload={(e) => handleCategorizedUpload(e, 'outdoorCalm')}
                                                        onRemove={(index) => handleCategorizedRemove('outdoorCalm', index)}
                                                    />
                                                </div>

                                            </div>
                                            <div className="flex gap-3">
                                                <button type="submit" className="flex-1 rounded-lg bg-[#1b6b5f] px-5 py-3 text-sm font-bold uppercase text-white hover:bg-[#15564d]">
                                                    {editingRoom ? 'Update Room' : 'Create Room'}
                                                </button>
                                                {editingRoom && (
                                                    <button type="button" onClick={resetRoomForm} className=" rounded-lg border border-slate-300 px-5 py-3 text-sm font-bold uppercase text-slate-600">
                                                        Cancel
                                                    </button>
                                                )}
                                            </div>
                                        </form>
                                    </Panel>
                                </div>

                                <Panel title="Room Inventory" subtitle="Listings customers can book. Multiple units allow overlapping bookings.">
                                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                                        {rooms.map((room) => (
                                            <RoomInventoryCard key={room._id} room={room} onEdit={() => editRoom(room)} onDelete={() => deleteRoom(room._id)} />
                                        ))}
                                    </div>
                                </Panel>
                            </div>
                        )}

                        {activeTab === 'Room Management' && (
                            <div className="grid gap-6 xl:grid-cols-2">
                                <div className="space-y-6">
                                    <Panel title={editingType ? 'Edit Room Category' : 'Add Room Category'} subtitle="Categories group room inventory, such as Deluxe, Suite, Villa, Cottage, or Dorm.">
                                        <form onSubmit={handleRoomTypeSubmit} className="space-y-4">
                                            <FormField label="Category name" value={typeForm.name} onChange={(value) => setTypeForm({ ...typeForm, name: value })} placeholder="Deluxe, Suite, Villa" />
                                            <div>
                                                <label className="mb-2 block text-xs font-bold uppercase text-slate-500">Description</label>
                                                <textarea
                                                    value={typeForm.description}
                                                    onChange={(e) => setTypeForm({ ...typeForm, description: e.target.value })}
                                                    className="h-24 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#1b6b5f]"
                                                    placeholder="What makes this category different?"
                                                />
                                            </div>
                                            <div className="flex gap-3">
                                                <button type="submit" className="flex-1 rounded-lg bg-[#1b6b5f] px-5 py-3 text-sm font-bold uppercase text-white hover:bg-[#15564d]">
                                                    {editingType ? 'Update Category' : 'Create Category'}
                                                </button>
                                                {editingType && (
                                                    <button type="button" onClick={resetTypeForm} className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-bold uppercase text-slate-600">
                                                        Cancel
                                                    </button>
                                                )}
                                            </div>
                                        </form>
                                    </Panel>

                                    <Panel title="Room Categories" subtitle="Select one of these while creating each room.">
                                        <div className="grid gap-4">
                                            {roomTypes.map((type) => (
                                                <CategoryCard key={type._id} type={type} onEdit={() => editCategory(type)} onDelete={() => deleteRoomType(type._id)} />
                                            ))}
                                        </div>
                                    </Panel>
                                </div>

                                <div className="space-y-6">
                                    <Panel title={editingAmenity ? 'Edit Amenity' : 'Add Resort Amenity'} subtitle="Amenities are resort-wide options. Pick any of them while creating a room.">
                                        <form onSubmit={handleAmenitySubmit} className="space-y-4">
                                            <FormField label="Amenity name" value={amenityForm.name} onChange={(value) => setAmenityForm({ ...amenityForm, name: value })} placeholder="WiFi, Pool, Breakfast" />
                                            <FormField label="Icon label" value={amenityForm.icon} onChange={(value) => setAmenityForm({ ...amenityForm, icon: value })} placeholder="wifi, pool, coffee" required={false} />
                                            <div>
                                                <label className="mb-2 block text-xs font-bold uppercase text-slate-500">Description</label>
                                                <textarea
                                                    value={amenityForm.description}
                                                    onChange={(e) => setAmenityForm({ ...amenityForm, description: e.target.value })}
                                                    className="h-24 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#1b6b5f]"
                                                    placeholder="Optional guest-facing note"
                                                />
                                            </div>
                                            <div className="flex gap-3">
                                                <button type="submit" className="flex-1 rounded-lg bg-[#1b6b5f] px-5 py-3 text-sm font-bold uppercase text-white hover:bg-[#15564d]">
                                                    {editingAmenity ? 'Update Amenity' : 'Create Amenity'}
                                                </button>
                                                {editingAmenity && (
                                                    <button type="button" onClick={resetAmenityForm} className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-bold uppercase text-slate-600">
                                                        Cancel
                                                    </button>
                                                )}
                                            </div>
                                        </form>
                                    </Panel>

                                    <Panel title="Resort Amenities" subtitle="These are selectable in the room inventory form.">
                                        <div className="grid gap-4 md:grid-cols-2">
                                            {amenities.map((amenity) => (
                                                <AmenityCard key={amenity._id} amenity={amenity} onEdit={() => editAmenity(amenity)} onDelete={() => deleteAmenity(amenity._id)} />
                                            ))}
                                        </div>
                                    </Panel>
                                </div>
                            </div>
                        )}

                        {activeTab === 'Bookings' && (
                            <Panel title="All Bookings" subtitle="Reservation dates, payment status, and revenue.">
                                <div>
                                    <DataTable
                                        headers={['Guest', 'Room', 'Dates', 'Status', 'Price', 'Actions']}
                                        rows={bookings.map((booking) => [
                                            booking.user?.name || 'Guest',
                                            booking.room?.name || 'Room',
                                            `${new Date(booking.checkInDate).toLocaleDateString()} - ${new Date(booking.checkOutDate).toLocaleDateString()}`,
                                            <StatusBadge key={booking._id} status={booking.paymentStatus} />,
                                            `$${booking.totalPrice}`,
                                            <div key={booking._id} className="flex gap-2">
                                                {!booking.isCancelled && booking.paymentStatus !== 'Cancelled' && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleCancelBooking(booking._id)}
                                                            className="px-3 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                                                        >
                                                            Cancel
                                                        </button>
                                                        {booking.paymentStatus === 'Completed' && (
                                                            <button
                                                                type="button"
                                                                onClick={() => handleRefundBooking(booking._id)}
                                                                className="px-3 py-1 text-xs bg-orange-100 text-orange-700 rounded hover:bg-orange-200 transition-colors"
                                                            >
                                                                Refund
                                                            </button>
                                                        )}
                                                    </>
                                                )}
                                                {booking.isCancelled && (
                                                    <span className="px-3 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                                                        Cancelled
                                                    </span>
                                                )}
                                            </div>
                                        ])}
                                    />
                                </div>
                            </Panel>
                        )}

                        {activeTab === 'Users' && (
                            <Panel title="Users" subtitle="Guest accounts and admin markers.">
                                <div className="grid gap-3">
                                    {users.map((item) => (
                                        <div key={item._id} className="flex items-center justify-between border border-slate-200 bg-white p-4">
                                            <div>
                                                <p className="font-semibold text-slate-950">{item.name} {item.isAdmin && <span className="ml-2 rounded bg-[#e4fff6] px-2 py-1 text-xs text-[#1b6b5f]">Admin</span>}</p>
                                                <p className="text-sm text-slate-500">{item.email}</p>
                                            </div>
                                            {!item.isAdmin && (
                                                <button type="button" onClick={() => deleteUser(item._id)} className="text-red-500 hover:text-red-700">
                                                    <Trash2 size={18} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </Panel>
                        )}

                        {activeTab === 'Reviews' && (
                            <Panel title="Reviews" subtitle="Approve or hide guest reviews.">
                                <div className="grid gap-4">
                                    {reviews.map((review) => (
                                        <div key={review._id} className="border border-slate-200 bg-white p-5">
                                            <div className="flex items-start justify-between gap-4">
                                                <div>
                                                    <p className="font-semibold text-slate-950">{review.user?.name || 'Guest'} on {review.room?.name || 'Room'}</p>
                                                    <p className="mt-2 text-sm leading-6 text-slate-600">"{review.comment}"</p>
                                                    <p className="mt-2 text-sm font-semibold text-[#1b6b5f]">{review.rating} stars</p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => handleReviewAction(review._id, !review.isApproved)}
                                                    className={`rounded-lg px-3 py-2 text-sm font-bold ${review.isApproved ? 'bg-red-50 text-red-600' : 'bg-[#e4fff6] text-[#1b6b5f]'}`}
                                                >
                                                    {review.isApproved ? <X size={16} /> : <Check size={16} />}
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </Panel>
                        )}

                        {activeTab === 'Packages' && (
                            <div className="flex flex-col gap-8">
                                <Panel title={editingPackage ? 'Edit Package' : 'Create New Package'} subtitle="Add and manage resort packages.">
                                    <form onSubmit={handlePackageSubmit} className="space-y-4">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <FormField
                                                label="Package Name"
                                                value={packageForm.name}
                                                onChange={(value) => setPackageForm({ ...packageForm, name: value })}
                                                required
                                            />
                                            <FormField
                                                label="Price ($)"
                                                type="number"
                                                value={packageForm.price}
                                                onChange={(value) => setPackageForm({ ...packageForm, price: Number(value) })}
                                                required
                                            />
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                            <FormField
                                                label="Duration"
                                                placeholder="e.g. 3 days, 1 week"
                                                value={packageForm.duration}
                                                onChange={(value) => setPackageForm({ ...packageForm, duration: value })}
                                                required
                                            />
                                            <FormField
                                                label="Capacity (Guests)"
                                                type="number"
                                                value={packageForm.capacity}
                                                onChange={(value) => setPackageForm({ ...packageForm, capacity: Number(value) })}
                                            />
                                            <FormField
                                                label="Discount (%)"
                                                type="number"
                                                value={packageForm.discount}
                                                onChange={(value) => setPackageForm({ ...packageForm, discount: Number(value) })}
                                                min="0"
                                                max="100"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-xs font-bold uppercase text-slate-500">Description</label>
                                            <textarea
                                                value={packageForm.description}
                                                onChange={(e) => setPackageForm({ ...packageForm, description: e.target.value })}
                                                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#1b6b5f]"
                                                rows="3"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-xs font-bold uppercase text-slate-500">Image URL</label>
                                            <input
                                                type="url"
                                                value={packageForm.image}
                                                onChange={(e) => setPackageForm({ ...packageForm, image: e.target.value })}
                                                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#1b6b5f]"
                                            />
                                        </div>

                                        <div className="flex gap-4">
                                            <button
                                                type="submit"
                                                className="rounded-lg bg-[#1b6b5f] px-6 py-3 text-sm font-bold text-white hover:bg-[#15564d] transition"
                                            >
                                                {editingPackage ? 'Update Package' : 'Create Package'}
                                            </button>
                                            {editingPackage && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setEditingPackage(null);
                                                        setPackageForm({ ...emptyPackageForm });
                                                    }}
                                                    className="rounded-lg border border-slate-300 px-6 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50 transition"
                                                >
                                                    Cancel
                                                </button>
                                            )}
                                        </div>
                                    </form>
                                </Panel>

                                <Panel title="All Packages" subtitle="View, edit, and manage packages.">
                                    <div className="space-y-4">
                                        {packages.length === 0 ? (
                                            <p className="text-slate-500">No packages created yet.</p>
                                        ) : (
                                            packages.map((pkg) => (
                                                <div key={pkg._id} className="flex items-center justify-between bg-slate-50 p-4 rounded-lg border border-slate-200">
                                                    <div>
                                                        <h4 className="font-semibold text-slate-900">{pkg.name}</h4>
                                                        <p className="text-sm text-slate-600">${pkg.price} - {pkg.duration}</p>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => {
                                                                setEditingPackage(pkg);
                                                                setPackageForm(pkg);
                                                            }}
                                                            className="rounded-lg bg-[#1b6b5f] text-white p-2 hover:bg-[#15564d] transition"
                                                        >
                                                            <Edit size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeletePackage(pkg._id)}
                                                            className="rounded-lg bg-red-500 text-white p-2 hover:bg-red-600 transition"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </Panel>
                            </div>
                        )}

                        {activeTab === 'Settings' && (
                            <form onSubmit={updateSettings} className="space-y-8">
                                <Panel title="Pricing & Charges" subtitle="Configure taxes and fixed fees applied to bookings.">
                                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                                        <FormField label="GST (%)" type="number" value={resortSettings.gstPercent} onChange={(v) => setResortSettings({ ...resortSettings, gstPercent: Number(v) })} placeholder="e.g. 18" />
                                        <FormField label="Service Charge (₹)" type="number" value={resortSettings.serviceCharge} onChange={(v) => setResortSettings({ ...resortSettings, serviceCharge: Number(v) })} />
                                        <FormField label="Cleaning Fee (₹)" type="number" value={resortSettings.cleaningFee} onChange={(v) => setResortSettings({ ...resortSettings, cleaningFee: Number(v) })} />
                                        <FormField label="Child Pricing (₹)" type="number" value={resortSettings.childPrice} onChange={(v) => setResortSettings({ ...resortSettings, childPrice: Number(v) })} />
                                    </div>
                                </Panel>

                                <Panel title="Pricing Rules & Time-Based" subtitle="Manage dynamic pricing restrictions and time-based penalties.">
                                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                                        <FormField label="Weekend Markup (%)" type="number" value={resortSettings.weekendMarkupPercent} onChange={(v) => setResortSettings({ ...resortSettings, weekendMarkupPercent: Number(v) })} />
                                        <FormField label="Minimum Stay (Nights)" type="number" value={resortSettings.minStayNights} onChange={(v) => setResortSettings({ ...resortSettings, minStayNights: Number(v) })} />
                                        <FormField label="Maximum Stay (Nights)" type="number" value={resortSettings.maxStayNights} onChange={(v) => setResortSettings({ ...resortSettings, maxStayNights: Number(v) })} />
                                        <FormField label="Early Check-in Fee (₹)" type="number" value={resortSettings.earlyCheckInFee} onChange={(v) => setResortSettings({ ...resortSettings, earlyCheckInFee: Number(v) })} />
                                        <FormField label="Late Check-out Fee (₹)" type="number" value={resortSettings.lateCheckOutFee} onChange={(v) => setResortSettings({ ...resortSettings, lateCheckOutFee: Number(v) })} />
                                    </div>
                                </Panel>

                                <Panel title="Payment Settings" subtitle="Configure how guests pay for reservations.">
                                    <div className="grid gap-6 md:grid-cols-3">
                                        <FormField label="Advance Payment Required (%)" type="number" value={resortSettings.advancePercentage} onChange={(v) => setResortSettings({ ...resortSettings, advancePercentage: Number(v) })} />
                                        <label className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">
                                            Allow Partial Payment
                                            <input type="checkbox" checked={resortSettings.allowPartialPayment} onChange={(e) => setResortSettings({ ...resortSettings, allowPartialPayment: e.target.checked })} className="h-5 w-5" />
                                        </label>
                                        <label className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">
                                            Allow Pay at Property
                                            <input type="checkbox" checked={resortSettings.payAtProperty} onChange={(e) => setResortSettings({ ...resortSettings, payAtProperty: e.target.checked })} className="h-5 w-5" />
                                        </label>
                                    </div>
                                </Panel>

                                <Panel title="Booking Policies" subtitle="Set cancellation and refund rules visible to guests.">
                                    <div className="grid gap-6 md:grid-cols-2">
                                        <div>
                                            <label className="mb-2 block text-xs font-bold uppercase text-slate-500">Cancellation Policy</label>
                                            <textarea value={resortSettings.cancellationPolicy} onChange={(e) => setResortSettings({ ...resortSettings, cancellationPolicy: e.target.value })} className="h-24 w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-[#1b6b5f]" />
                                        </div>
                                        <div>
                                            <label className="mb-2 block text-xs font-bold uppercase text-slate-500">Refund Rules</label>
                                            <textarea value={resortSettings.refundRules} onChange={(e) => setResortSettings({ ...resortSettings, refundRules: e.target.value })} className="h-24 w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-[#1b6b5f]" />
                                        </div>
                                    </div>
                                </Panel>

                                <Panel title="Room & Guest Rules" subtitle="Define global limits beyond specific room capacities.">
                                    <div className="grid gap-6 md:grid-cols-3">
                                        <FormField label="Child Age Limit" type="number" value={resortSettings.childAgeLimit} onChange={(v) => setResortSettings({ ...resortSettings, childAgeLimit: Number(v) })} />
                                        <FormField label="Booking Cutoff (Hours before check-in)" type="number" value={resortSettings.bookingCutoffHours} onChange={(v) => setResortSettings({ ...resortSettings, bookingCutoffHours: Number(v) })} />
                                    </div>
                                </Panel>

                                <div className="flex justify-end pt-6 border-t border-slate-200 sticky bottom-0 bg-[#f7faf8] pb-4">
                                    <button
                                        type="submit"
                                        disabled={savingSettings}
                                        className="rounded-lg bg-[#1b6b5f] px-8 py-3 text-sm font-bold uppercase text-white hover:bg-[#15564d] transition disabled:opacity-50 min-w-[200px]"
                                    >
                                        {savingSettings ? <Loader2 className="animate-spin inline-block mr-2" size={16} /> : 'Save All Settings'}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

const StatCard = ({ icon, label, value }) => (
    <div className="border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-lg bg-[#e4fff6] text-[#1b6b5f]">
            {React.cloneElement(icon, { size: 22 })}
        </div>
        <p className="text-xs font-bold uppercase text-slate-500">{label}</p>
        <p className="mt-2 text-3xl font-semibold text-slate-950">{value}</p>
    </div>
);

const Panel = ({ title, subtitle, children, className = '' }) => (
    <section className={`border border-slate-200 bg-white p-5 shadow-sm ${className}`}>
        <div className="mb-5">
            <h2 className="text-2xl font-semibold text-slate-950">{title}</h2>
            {subtitle && <p className="mt-2 text-sm leading-6 text-slate-500">{subtitle}</p>}
        </div>
        {children}
    </section>
);

const FormField = ({ label, type = 'text', value, onChange, placeholder = '', required = true }) => (
    <div>
        <label className="mb-2 block text-xs font-bold uppercase text-slate-500">{label}</label>
        <input
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#1b6b5f]"
            required={required}
        />
    </div>
);

const ImageManager = ({ label = 'Images', images, uploading, onUpload, onRemove }) => (
  <div className="w-full">
    
    {/* LABEL */}
    <label className="mb-2 block text-xs font-bold uppercase text-slate-500">
      {label}
    </label>

    {/* MAIN LAYOUT */}
    <div className="flex gap-4 items-start">

      {/* LEFT: Upload */}
      <label className="flex h-24 w-24 shrink-0 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-500 hover:border-[#1b6b5f] hover:text-[#1b6b5f] transition">
        
        {uploading 
          ? <Loader2 className="animate-spin" size={18} /> 
          : <ImagePlus size={18} />
        }

        <span className="mt-1 text-xs">Upload</span>

        <input type="file" multiple onChange={onUpload} className="hidden" />
      </label>

      {/* RIGHT: Images */}
      <div className="flex-1 flex flex-wrap gap-3">
        {images.map((img, index) => (
          <div
            key={`${img}-${index}`}
            className="relative h-24 w-24 overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
          >
            <img
              src={img}
              alt=""
              className="h-full w-full object-cover"
            />

            <button
              type="button"
              onClick={() => onRemove(index)}
              className="absolute top-1 right-1 bg-black/60 text-white rounded p-1"
            >
              <X size={12} />
            </button>
          </div>
        ))}
      </div>

    </div>
  </div>
);

const RoomInventoryCard = ({ room, onEdit, onDelete }) => (
    <article className="flex flex-col gap-4 border border-slate-200 bg-white p-4 transition-shadow hover:shadow-md">
        <img src={room.images?.[0]} alt={room.name} className="h-48 w-full bg-slate-100 object-cover rounded" />
        <div className="flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold text-slate-950 text-lg">{room.name}</h3>
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${room.availability === false ? 'bg-red-50 text-red-600' : 'bg-[#e4fff6] text-[#1b6b5f]'}`}>
                    {room.availability === false ? 'Hidden' : 'Live'}
                </span>
            </div>
            <p className="mt-2 text-sm text-slate-600">{room.type} <span className="mx-1 text-slate-300">•</span> <span className="font-semibold">${room.pricePerNight}</span> / night</p>
            <p className="mt-1 text-xs text-slate-500">{room.totalRooms || 1} units <span className="mx-1 text-slate-300">•</span> Base {room.maxGuests} guests included</p>

            <div className="mt-4 flex flex-wrap gap-2">
                {(room.amenities || []).slice(0, 4).map((amenity) => (
                    <span key={amenity} className="rounded border border-slate-100 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-600">{amenity}</span>
                ))}
                {(room.amenities || []).length > 4 && (
                    <span className="rounded border border-slate-100 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-600">
                        +{(room.amenities || []).length - 4} more
                    </span>
                )}
            </div>
        </div>
        <div className="flex gap-2 pt-4 border-t border-slate-100 mt-2">
            <button type="button" onClick={onEdit} className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#1b6b5f] bg-[#e4fff6] py-2 text-sm font-semibold text-[#1b6b5f] hover:bg-[#1b6b5f] hover:text-white transition-colors">
                <Edit size={16} /> Edit
            </button>
            <button type="button" onClick={onDelete} className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 py-2 text-sm font-semibold text-red-600 hover:bg-red-600 hover:text-white transition-colors">
                <Trash2 size={16} /> Delete
            </button>
        </div>
    </article>
);

const CategoryCard = ({ type, onEdit, onDelete }) => (
    <article className="border border-slate-200 bg-white p-4">
        <div className="flex items-start justify-between gap-3">
            <div>
                <h3 className="text-xl font-semibold text-slate-950">{type.name}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">{type.description || 'No description yet.'}</p>
            </div>
            <div className="flex gap-2">
                <button type="button" onClick={onEdit} className="text-slate-500 hover:text-[#1b6b5f]"><Edit size={16} /></button>
                <button type="button" onClick={onDelete} className="text-red-500 hover:text-red-700"><Trash2 size={16} /></button>
            </div>
        </div>
    </article>
);

const AmenityCard = ({ amenity, onEdit, onDelete }) => (
    <article className="border border-slate-200 bg-white p-4">
        <div className="flex items-start justify-between gap-3">
            <div>
                <h3 className="text-lg font-semibold text-slate-950">{amenity.name}</h3>
                {amenity.icon && <p className="mt-1 text-xs font-bold uppercase text-[#1b6b5f]">{amenity.icon}</p>}
                <p className="mt-2 text-sm leading-6 text-slate-500">{amenity.description || 'No description yet.'}</p>
            </div>
            <div className="flex gap-2">
                <button type="button" onClick={onEdit} className="text-slate-500 hover:text-[#1b6b5f]"><Edit size={16} /></button>
                <button type="button" onClick={onDelete} className="text-red-500 hover:text-red-700"><Trash2 size={16} /></button>
            </div>
        </div>
    </article>
);

const StatusBadge = ({ status }) => {
    const getStatusStyles = (status) => {
        switch (status) {
            case 'Completed':
                return 'bg-green-50 text-green-700';
            case 'Refunded':
                return 'bg-orange-50 text-orange-700';
            case 'Cancelled':
                return 'bg-red-50 text-red-700';
            default:
                return 'bg-yellow-50 text-yellow-700';
        }
    };

    return (
        <span className={`rounded px-2 py-1 text-xs font-bold ${getStatusStyles(status)}`}>
            {status}
        </span>
    );
};

const DataTable = ({ headers, rows }) => (
    <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
            <thead>
                <tr className="border-b border-slate-200 text-xs font-bold uppercase text-slate-500">
                    {headers.map((header) => (
                        <th key={header} className="pb-3 pr-4">{header}</th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {rows.map((row, index) => (
                    <tr key={index} className="border-b border-slate-100">
                        {row.map((cell, cellIndex) => (
                            <td key={cellIndex} className="py-4 pr-4 text-slate-700">{cell}</td>
                        ))}
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

export default AdminDashboard;
