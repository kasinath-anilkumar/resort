import { motion } from 'framer-motion';
import { Mail, MapPin, MessageSquare, Phone, Send } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'react-toastify';
import FormField from '../components/FormField';

const Contact = () => {
    const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });

    const handleSubmit = (e) => {
        e.preventDefault();
        toast.success("Thank you. We'll be in touch shortly.");
        setForm({ name: '', email: '', subject: '', message: '' });
    };

    return (
        <div className="min-h-screen pt-32 pb-20">
            <div className="container mx-auto px-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
                    <div className="space-y-12">
                        <div>
                            <span className="text-beige uppercase tracking-[0.3em] text-xs font-bold mb-4 block">Connect with Us</span>
                            <h1 className="text-4xl md:text-6xl font-serif mb-8">Reach Out</h1>
                            <p className="text-base md:text-lg text-slate-600 leading-relaxed font-light">
                                Whether you have a question about reservations, events, or simply want to learn more about the Grand Horizon experience, we are here to assist you.
                            </p>
                        </div>

                        <div className="space-y-8">
                            <ContactItem icon={<Phone />} label="Reservations" value="+1 (234) 567-8900" />
                            <ContactItem icon={<Mail />} label="Email Us" value="concierge@grandhorizon.com" />
                            <ContactItem icon={<MapPin />} label="Global Office" value="123 Paradise Road, Ocean View, Maldives" />
                        </div>
                    </div>

                    <motion.div 
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="form-card p-6 md:p-10"
                    >
                        <h3 className="text-2xl font-serif mb-8 flex items-center gap-3">
                            <MessageSquare className="text-beige" /> Send a Message
                        </h3>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormField
                                    id="contact-name"
                                    label="Full Name"
                                    placeholder="John Doe"
                                    value={form.name}
                                    onChange={(value) => setForm((prev) => ({ ...prev, name: value }))}
                                />
                                <FormField
                                    id="contact-email"
                                    label="Email Address"
                                    type="email"
                                    placeholder="john@example.com"
                                    value={form.email}
                                    onChange={(value) => setForm((prev) => ({ ...prev, email: value }))}
                                />
                            </div>
                            <FormField
                                id="contact-subject"
                                label="Subject"
                                placeholder="Reservation Inquiry"
                                value={form.subject}
                                onChange={(value) => setForm((prev) => ({ ...prev, subject: value }))}
                            />
                            <FormField
                                id="contact-message"
                                label="Your Message"
                                as="textarea"
                                placeholder="How can we assist you today?"
                                value={form.message}
                                onChange={(value) => setForm((prev) => ({ ...prev, message: value }))}
                                rows={6}
                            />
                            <button type="submit" className="form-submit flex items-center justify-center gap-3 group">
                                Send Inquiry <Send size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                            </button>
                        </form>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

const ContactItem = ({ icon, label, value }) => (
    <div className="flex gap-6 items-center">
        <div className="p-4 bg-white/5 text-beige rounded-full border border-white/10 italic">
            {React.cloneElement(icon, { size: 24 })}
        </div>
        <div>
            <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-1">{label}</p>
            <p className="text-xl font-serif">{value}</p>
        </div>
    </div>
);

export default Contact;
