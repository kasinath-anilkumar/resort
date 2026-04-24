import { Heart, Loader2, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import API from '../api';

const Packages = () => {
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedPackage, setSelectedPackage] = useState(null);

    useEffect(() => {
        fetchPackages();
    }, []);

    const fetchPackages = async () => {
        try {
            setLoading(true);
            const { data } = await API.get('/packages');
            setPackages(data);
        } catch (error) {
            console.error('Error fetching packages:', error);
            toast.error('Failed to fetch packages');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex justify-center items-center">
                <Loader2 size={48} className="animate-spin text-gold" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white pt-32">
            {/* Header */}
            <section className="py-12 bg-white">
                <div className="container mx-auto px-6">
                    <div className="text-center mb-12">
                        <span className="text-black uppercase tracking-[0.3em] text-xs font-bold mb-4 block">
                            Our Offerings
                        </span>
                        <h1 className="text-black text-5xl md:text-6xl font-serif tracking-tight mb-6">
                            Curated Packages
                        </h1>
                        <p className="text-slate-600 text-lg max-w-2xl mx-auto">
                            Choose from our selection of luxurious resort packages designed to create unforgettable experiences.
                        </p>
                    </div>

                    {packages.length === 0 ? (
                        <div className="text-center py-12">
                            <p className="text-slate-600 text-lg">No packages available at the moment.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {packages.map((pkg) => (
                                <div
                                    key={pkg._id}
                                    className="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:-translate-y-2"
                                    onClick={() => setSelectedPackage(pkg)}
                                >
                                    {/* Image */}
                                    <div className="relative h-80 overflow-hidden bg-slate-100">
                                        <img
                                            src={pkg.image}
                                            alt={pkg.name}
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                        />
                                        {pkg.discount > 0 && (
                                            <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                                                -{pkg.discount}%
                                            </div>
                                        )}
                                    </div>

                                    {/* Content */}
                                    <div className="p-6">
                                        <div className="flex justify-between items-start mb-3">
                                            <h3 className="text-2xl font-serif text-black">{pkg.name}</h3>
                                            <Heart
                                                size={24}
                                                className="text-slate-400 hover:text-red-500 transition cursor-pointer"
                                            />
                                        </div>

                                        <p className="text-slate-600 text-sm mb-4 line-clamp-2">
                                            {pkg.description}
                                        </p>

                                        {/* Duration and Capacity */}
                                        <div className="flex justify-between items-center mb-4 pb-4 border-b">
                                            <span className="text-sm text-slate-500">📅 {pkg.duration}</span>
                                            <span className="text-sm text-slate-500">👥 Up to {pkg.capacity} guests</span>
                                        </div>

                                        {/* Highlights */}
                                        {pkg.highlights && pkg.highlights.length > 0 && (
                                            <div className="mb-4">
                                                <p className="text-xs font-semibold text-slate-600 mb-2">Highlights:</p>
                                                <div className="flex flex-wrap gap-2">
                                                    {pkg.highlights.slice(0, 2).map((highlight, i) => (
                                                        <span key={i} className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded">
                                                            {highlight}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Price and CTA */}
                                        <div className="flex justify-between items-center">
                                            <div>
                                                <p className="text-xs text-slate-500">Starting from</p>
                                                <p className="text-3xl font-serif text-black">${pkg.price}</p>
                                            </div>
                                            <button className="btn-primary px-6 py-2 text-sm">
                                                View Details
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Modal for Package Details */}
            {selectedPackage && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 flex justify-between items-center p-6 border-b bg-white">
                            <h2 className="text-3xl font-serif text-black">{selectedPackage.name}</h2>
                            <button
                                onClick={() => setSelectedPackage(null)}
                                className="text-slate-600 hover:text-black text-2xl"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="p-6">
                            <img
                                src={selectedPackage.image}
                                alt={selectedPackage.name}
                                className="w-full h-96 object-cover rounded-xl mb-6"
                            />

                            <div className="space-y-4 mb-6">
                                <p className="text-slate-600 text-lg">{selectedPackage.description}</p>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-slate-50 p-4 rounded-lg">
                                        <p className="text-xs text-slate-500 mb-1">Duration</p>
                                        <p className="text-lg font-semibold text-black">{selectedPackage.duration}</p>
                                    </div>
                                    <div className="bg-slate-50 p-4 rounded-lg">
                                        <p className="text-xs text-slate-500 mb-1">Capacity</p>
                                        <p className="text-lg font-semibold text-black">Up to {selectedPackage.capacity} guests</p>
                                    </div>
                                </div>

                                {selectedPackage.highlights && selectedPackage.highlights.length > 0 && (
                                    <div>
                                        <p className="font-semibold text-black mb-3">Package Highlights:</p>
                                        <ul className="space-y-2">
                                            {selectedPackage.highlights.map((highlight, i) => (
                                                <li key={i} className="flex items-center gap-2 text-slate-600">
                                                    <Star size={16} className="text-gold" />
                                                    {highlight}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {selectedPackage.amenities && selectedPackage.amenities.length > 0 && (
                                    <div>
                                        <p className="font-semibold text-black mb-3">Included Amenities:</p>
                                        <div className="grid grid-cols-2 gap-2">
                                            {selectedPackage.amenities.map((amenity, i) => (
                                                <div key={i} className="flex items-center gap-2 text-slate-600">
                                                    <span>✓</span>
                                                    {amenity}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="border-t pt-6 flex justify-between items-center">
                                <div>
                                    <p className="text-slate-500">Price</p>
                                    <p className="text-4xl font-serif text-black">${selectedPackage.price}</p>
                                </div>
                                <button className="btn-primary px-8 py-3">
                                    Book Now
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Packages;