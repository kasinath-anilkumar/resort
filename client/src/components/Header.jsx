import { AnimatePresence, motion } from 'framer-motion';
import { LayoutDashboard, LogOut, Menu, User, X } from 'lucide-react';
import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import logo from '../assets/logo.png';

const Header = () => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const navLinks = [
        { name: 'Home', path: '/' },
        { name: 'Rooms', path: '/rooms' },
        { name: 'Packages', path: '/packages' },
        { name: 'About', path: '/about' },
        { name: 'Contact', path: '/contact' },
    ];

    return (
        <header
            className={`fixed w-full z-50 transition-all duration-300 ${isScrolled
                    ? 'bg-white/90 backdrop-blur-xl py-4 shadow-lg text-slate-900'
                    : 'bg-transparent py-6 text-white'
                }`}
        >
            <div className="container mx-auto px-6 flex justify-between items-center">

                {/* Logo */}
                <div>
                    <Link to="/">
                        {/* <img
                            src={logo}
                            alt="logo"
                            className="h-20  object-contain transition-all duration-300"
                        />   */}
                        <h1 className={`text-4xl font-bold ${isScrolled ? 'text-[#134941]' : 'text-white'}`}>Vezhambal</h1>
                    </Link>
                </div>

                {/* Desktop Nav */}
                <nav className="hidden md:flex items-center space-x-10">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            to={link.path}
                            className={`text-sm uppercase tracking-widest transition-colors ${
                                isScrolled
                                    ? 'text-black hover:text-[#134941]'
                                    : 'text-gray-300 hover:text-slate-400'
                            }`}
                        >
                            {link.name}
                        </Link>
                    ))}

                    {user ? (
                        <div
                            className={`flex items-center space-x-6 pl-6 border-l ${isScrolled ? 'border-slate-200' : 'border-white/30'
                                }`}
                        >
                            <Link
                                to={user.isAdmin ? "/admin" : "/dashboard"}
                                className={`flex items-center gap-2 ${isScrolled ? 'text-slate-800 ' : 'text-[#D4AF37]'
                                    }`}
                            >
                                {user.isAdmin ? <LayoutDashboard size={18} /> : <User size={18} />}
                                <span className="text-sm uppercase tracking-widest">
                                    {user.name.split(' ')[0]}
                                </span>
                            </Link>

                            <button
                                onClick={handleLogout}
                                className={`transition ${isScrolled
                                        ? 'text-slate-500 hover:text-red-500'
                                        : 'text-[#D4AF37] hover:text-red-500'
                                    }`}
                            >
                                <LogOut size={18} />
                            </button>
                        </div>
                    ) : (
                        <Link
                            to="/login"
                            className={`bg-[#1b6b5f] !py-2 !px-6 text-xs rounded ${isScrolled ? 'text-white' : 'text-white'}`}
                        >
                            Login/Register
                        </Link>
                    )}
                </nav>

                {/* Mobile Menu Toggle */}
                <button
                    className={`md:hidden ${isScrolled ? 'text-slate-900' : 'text-white'
                        }`}
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                >
                    {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
                </button>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, x: '100%' }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: '100%' }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className="fixed inset-0 z-[60] bg-white flex flex-col p-8 md:hidden shadow-2xl"
                    >
                        <div className="flex justify-between items-center mb-16">
                            <span className="text-xl font-serif font-bold tracking-[0.2em] text-slate-900">
                                GRAND HORIZON
                            </span>
                            <button
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="p-2 bg-slate-100 rounded-full text-slate-900"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <nav>
                            <ul className="space-y-8">
                                {navLinks.map((link, i) => (
                                    <motion.li
                                        key={link.name}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.1 * i + 0.3 }}
                                    >
                                        <Link
                                            to={link.path}
                                            onClick={() => setIsMobileMenuOpen(false)}
                                            className="text-3xl font-serif tracking-widest block py-2 text-slate-800 hover:text-black transition-colors"
                                        >
                                            {link.name}
                                        </Link>
                                    </motion.li>
                                ))}

                                {user ? (
                                    <motion.li
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.1 * navLinks.length + 0.3 }}
                                        className="pt-8 border-t border-slate-200"
                                    >
                                        <div className="flex flex-col gap-6">
                                            <Link
                                                to={user.isAdmin ? "/admin" : "/dashboard"}
                                                onClick={() => setIsMobileMenuOpen(false)}
                                                className="text-slate-900 text-lg uppercase tracking-widest flex items-center gap-3"
                                            >
                                                <LayoutDashboard size={20} /> {user.name}
                                            </Link>

                                            <button
                                                onClick={handleLogout}
                                                className="text-red-500 text-lg uppercase tracking-widest flex items-center gap-3"
                                            >
                                                <LogOut size={20} /> Sign Out
                                            </button>
                                        </div>
                                    </motion.li>
                                ) : (
                                    <motion.li
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.1 * navLinks.length + 0.3 }}
                                        className="pt-8"
                                    >
                                        <Link
                                            to="/login"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                            className="btn-beige w-full block text-center !py-4"
                                        >
                                            Book Your Stay
                                        </Link>
                                    </motion.li>
                                )}
                            </ul>
                        </nav>

                        <div className="mt-auto pt-8 border-t border-slate-200 text-center">
                            <p className="text-slate-500 text-[10px] uppercase tracking-[0.3em]">
                                Excellence in Hospitality Since 1995
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
};

export default Header;