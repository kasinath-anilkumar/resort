import { motion } from 'framer-motion';
import { Award, GlassWater, Globe, Users } from 'lucide-react';
import React from 'react';

const About = () => {
    return (
        <div className="min-h-screen pt-32 pb-20 bg-[#002a17]">
            <div className="container mx-auto px-6">
                <div className="max-w-4xl mx-auto text-center mb-20">
                    <span className="text-white uppercase tracking-[0.3em] text-xs font-bold mb-4 block">Our Legacy</span>
                    <h1 className="text-[#0c5f05] text-4xl md:text-7xl font-serif mb-8 leading-tight">A Journey Through <br /> <span className="text-white italic">Pure Elegance</span></h1>
                    <p className="text-lg md:text-xl text-white leading-relaxed font-light">
                        Founded on the principles of unparalleled luxury and soulful hospitality, Grand Horizon has been a sanctuary for world travelers for over three decades. Our commitment to excellence is woven into every detail of your stay.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-32">
                    <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
                        <img src="https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80" alt="Resort" className="rounded-3xl shadow-2xl grayscale hover:grayscale-0 transition-all duration-700" />
                    </motion.div>
                    <div className="flex flex-col justify-center space-y-8">
                        <h2 className="text-4xl font-serif">The Grand Horizon Vision</h2>
                        <p className="text-white/60 leading-loose">
                            We believe that luxury is not just about opulent surroundings, but about the feelings and memories created within them. Our vision is to provide an escape where time stands still, and every whim is anticipated with grace.
                        </p>
                        <div className="grid grid-cols-2 gap-8">
                            <div>
                                <h4 className="text-beige text-3xl font-serif mb-2">30+</h4>
                                <p className="text-slate-500 text-xs uppercase tracking-widest">Years of Excellence</p>
                            </div>
                            <div>
                                <h4 className="text-beige text-3xl font-serif mb-2">150</h4>
                                <p className="text-slate-500 text-xs uppercase tracking-widest">Bespoke Suites</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 text-center border-t border-white/5 pt-20">
                    <AboutFeature icon={<Award />} title="Awarded Safety" desc="International standards of security and hygiene." />
                    <AboutFeature icon={<Users />} title="Expert Team" desc="Dedicated concierges at your service 24/7." />
                    <AboutFeature icon={<Globe />} title="Eco Conscious" desc="Commitments to sustainable luxury and local impact." />
                    <AboutFeature icon={<GlassWater />} title="Premium Spa" desc="Regenerative treatments for a holistic escape." />
                </div>
            </div>
        </div>
    );
};

const AboutFeature = ({ icon, title, desc }) => (
    <div className="space-y-4">
        <div className="text-beige flex justify-center">{React.cloneElement(icon, { size: 40 })}</div>
        <h3 className="text-lg font-serif">{title}</h3>
        <p className="text-slate-500 text-sm">{desc}</p>
    </div>
);

export default About;
