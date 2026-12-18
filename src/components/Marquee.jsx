import React from 'react';
import { motion } from 'framer-motion';

export const Marquee = ({ text, speed = 25 }) => {
  return (
    <div className="overflow-hidden bg-[#0a0a0a] border-b border-white/10 py-2.5">
      <motion.div
        animate={{ x: ['0%', '-33.333%'] }}
        transition={{ duration: speed, repeat: Infinity, ease: 'linear' }}
        className="flex whitespace-nowrap will-change-transform"
        style={{ transform: 'translateZ(0)' }}
      >
        {[...Array(3)].map((_, i) => (
          <div key={i} className="flex items-center shrink-0">
            {text.split('•').map((item, idx) => (
              <span key={idx} className="text-xs uppercase tracking-[0.25em] text-[#C5A880] mx-6 flex items-center font-sans font-medium">
                {item.trim()}
                <span className="ml-6 text-white/30">•</span>
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
};

export const AnnouncementBar = () => {
  const marqueeText = 'Premium Jacquard • Elegance Simplified • Build Your Signature Bundle & Save';
  return <Marquee text={marqueeText} speed={35} />;
};
