import React, { useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export const MagneticButton = ({ children, className, onClick, href }) => {
  const btnRef = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseX = useSpring(x, { stiffness: 120, damping: 12 });
  const mouseY = useSpring(y, { stiffness: 120, damping: 12 });

  useEffect(() => {
    const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!hasFinePointer) return;

    const handleMouseMove = (e) => {
      const btn = btnRef.current;
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const distanceX = e.clientX - centerX;
      const distanceY = e.clientY - centerY;
      const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);

      const pullRadius = 160;

      if (distance < pullRadius) {
        x.set(distanceX * 0.7);
        y.set(distanceY * 0.7);
      } else {
        x.set(0);
        y.set(0);
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [x, y]);

  const handleMouseLeave = () => {
    const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!hasFinePointer) return;
    x.set(0);
    y.set(0);
  };

  const hasFinePointer = typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const Component = href ? motion.a : motion.button;

  return (
    <Component
      ref={btnRef}
      href={href}
      onClick={onClick}
      onMouseLeave={handleMouseLeave}
      style={hasFinePointer ? { x: mouseX, y: mouseY, display: 'inline-block' } : { display: 'inline-block' }}
      whileTap={{ scale: 0.95 }}
      className={className}
    >
      {children}
    </Component>
  );
};
