import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion';
import { Search, User, ShoppingBag, ChevronLeft, ChevronRight, MessageCircle, X, Menu, Trash2 } from 'lucide-react';
import './index.css';

const MagneticButton = ({ children, className, onClick, href }) => {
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

      // Proximity radius (160px) to pull button when mouse comes near
      const pullRadius = 160;

      if (distance < pullRadius) {
        // Stronger magnetic pull factor (0.7)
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

const CurrencyContext = React.createContext();
const useCurrency = () => React.useContext(CurrencyContext);

// Brand data with the exact custom metallic logo images provided
const BRANDS = [
  { name: 'GUCCI', folder: 'GUCCI_!', count: 20, logo: '/brands/gucci.webp' },
  { name: 'DIOR', folder: 'DIOR_!', count: 7, logo: '/brands/dior.png' },
  { name: 'HERMÈS', folder: 'HERMES_!', count: 8, logo: '/brands/hermes.webp' },
  { name: 'BURBERRY', folder: 'BURBERRY_!', count: 5, logo: '/brands/burberry.png' },
  { name: 'LOUIS VUITTON', folder: 'LOUIS VUITTON_!', count: 5, logo: '/brands/louis_vuitton.webp' },
  { name: 'CHANEL', folder: 'CHANEL_!', count: 1, logo: '/brands/chanel.png' },
  { name: 'FERRAGAMO', folder: 'Salvatore Ferragamo_!', count: 2, logo: '/brands/ferragamo.webp' },
  { name: 'GIVENCHY', folder: 'GIVENCHY_!', count: 1, logo: '/brands/givenchy.webp' },
];

// Shopify Storefront API client helper
const domain = import.meta.env.VITE_SHOPIFY_DOMAIN || 'signature-r9nzewjm.myshopify.com';
const storefrontAccessToken = import.meta.env.VITE_SHOPIFY_STOREFRONT_TOKEN || 'd541ded103732d88741b8fe0a15e7152';

async function shopifyFetch(query, variables = {}) {
  try {
    const response = await fetch(`https://${domain}/api/2024-01/graphql.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': storefrontAccessToken,
      },
      body: JSON.stringify({ query, variables }),
    });
    const json = await response.json();
    if (json.errors) {
      console.error('Shopify API errors:', json.errors);
    }
    return json.data;
  } catch (error) {
    console.error('Error fetching from Shopify:', error);
    return null;
  }
}

// Marquee Component
const Marquee = ({ text, speed = 25 }) => {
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

// Announcement Bar
const AnnouncementBar = () => {
  const marqueeText = 'Premium Jacquard • Elegance Simplified • Build Your Signature Bundle & Save';
  return <Marquee text={marqueeText} speed={35} />;
};

// Header Component
const Header = ({ cart, setCartOpen, searchOpen, setSearchOpen, onNavigate, currency, setCurrency }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const totalQuantity = cart.reduce((acc, item) => acc + item.quantity, 0);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setIsScrolled(window.scrollY > 10);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleItemClick = (e, item) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(item);
  };

  return (
    <>
      <header className={`sticky top-0 z-50 border-b border-white/10 transition-all duration-400 ease-in-out ${
        isScrolled
          ? 'bg-transparent backdrop-blur-[8px] [-webkit-backdrop-filter:blur(8px)] shadow-lg'
          : 'bg-[#050505] shadow-none'
      }`}>
        <div className="max-w-7xl mx-auto px-6 py-5">
          <div className={`flex items-center justify-between transition-all duration-400 ${isScrolled ? '[&_*]:drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]' : ''}`}>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-white/80 hover:text-white transition"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            <div className="hidden md:flex items-center gap-2 text-xs text-[#C5A880] tracking-widest uppercase">
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="bg-transparent border border-white/20 rounded px-2 py-1 text-white text-[10px] tracking-wider outline-none cursor-pointer hover:border-[#C5A880]"
              >
                <option value="LE" className="bg-[#111] text-white">LE (EGP)</option>
                <option value="USD" className="bg-[#111] text-white">USD ($)</option>
                <option value="EUR" className="bg-[#111] text-white">EUR (€)</option>
                <option value="SAR" className="bg-[#111] text-white">SAR (﷼)</option>
                <option value="AED" className="bg-[#111] text-white">AED (د.إ)</option>
              </select>
            </div>

            <div className="absolute left-1/2 transform -translate-x-1/2 text-center">
              <a href="#" className="inline-block group">
                <h1 className="text-2xl md:text-3xl font-light tracking-[0.3em] text-white group-hover:text-[#C5A880] transition-colors" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                  SIGNATURE
                </h1>
                <p className="text-[9px] tracking-[0.4em] text-white/40 uppercase mt-0.5">Maison de Cravates</p>
              </a>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={() => setSearchOpen(true)}
                className="p-2 text-white/80 hover:text-white hover:bg-white/5 rounded-full transition"
                aria-label="Search"
              >
                <Search size={18} />
              </button>
              <button
                onClick={() => setCartOpen(true)}
                className="p-2 text-white/80 hover:text-white hover:bg-white/5 rounded-full transition relative"
                aria-label="Cart"
              >
                <ShoppingBag size={18} />
                {totalQuantity > 0 && (
                  <span className="absolute top-1 right-1 bg-[#C5A880] text-black font-semibold text-[10px] rounded-full w-4 h-4 flex items-center justify-center">
                    {totalQuantity}
                  </span>
                )}
              </button>
            </div>
          </div>

          <nav className="hidden md:flex justify-center items-center gap-10 mt-6 pt-4 border-t border-white/5">
            {['Home', 'Shop', 'AI Concierge', 'The Journal', 'Contact', 'The Signature World'].map((item, idx) => (
              <a
                key={idx}
                href="#"
                onClick={(e) => handleItemClick(e, item)}
                className="text-xs uppercase tracking-[0.2em] text-white/70 hover:text-[#C5A880] transition-colors relative py-1 group"
              >
                {item}
                <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#C5A880] transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </nav>
        </div>
      </header>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: '-100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '-100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
            className="fixed inset-0 z-50 bg-[#0a0a0a] flex flex-col pt-6 px-6 md:hidden"
          >
            <div className="flex justify-between items-center mb-10">
              <h2 className="text-xl tracking-[0.2em] text-white" style={{ fontFamily: "'Cormorant Garamond', serif" }}>SIGNATURE</h2>
              <button onClick={() => setMobileMenuOpen(false)} className="p-2 text-white/80">
                <X size={24} />
              </button>
            </div>
            <div className="flex flex-col gap-6 text-lg">
              {['Home', 'Shop', 'AI Concierge', 'The Journal', 'Contact', 'The Signature World'].map((item) => (
                <a
                  key={item}
                  href="#"
                  onClick={(e) => handleItemClick(e, item)}
                  className="text-white/80 hover:text-[#C5A880] tracking-widest font-light transition"
                >
                  {item}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

const CartDrawer = ({ cartOpen, setCartOpen, cart, removeFromCart, updateQuantity }) => {
  const { currency, formatPrice, convertPrice } = useCurrency();
  const [checkoutStep, setCheckoutStep] = useState('cart'); // 'cart' or 'details'
  const [email, setEmail] = useState('');
  const [emailOffers, setEmailOffers] = useState(true);
  const [country, setCountry] = useState('Egypt');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [address, setAddress] = useState('');
  const [apartment, setApartment] = useState('');
  const [city, setCity] = useState('');
  const [governorate, setGovernorate] = useState('Cairo');
  const [postalCode, setPostalCode] = useState('');
  const [phone, setPhone] = useState('');
  const [saveInfo, setSaveInfo] = useState(false);
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [billingSame, setBillingSame] = useState(true);

  const subtotalLE = cart.reduce((acc, item) => acc + parseFloat(item.price) * item.quantity, 0);
  const shippingLE = shippingMethod === 'standard' ? 100.00 : 0.00;
  const grandTotalLE = subtotalLE + shippingLE;

  const handleCheckoutSubmit = (e) => {
    e.preventDefault();
    if (!firstName || !lastName || !phone || !address) {
      alert('Please fill in your name, phone, and delivery address.');
      return;
    }

    const newOrder = {
      customer: `${firstName} ${lastName}`,
      phone: phone,
      email: email || 'N/A',
      address: `${address}${apartment ? `, ${apartment}` : ''}, ${governorate}`,
      items: cart.map(i => {
        let imgPath = i.image || i.images?.[0] || '/matching/68dab2ae-6d14-4bae-ae36-4adbcc63afa5.jpg';
        if (imgPath.startsWith('data:') || imgPath.startsWith('blob:')) {
          imgPath = '/matching/68dab2ae-6d14-4bae-ae36-4adbcc63afa5.jpg';
        }
        return {
          productId: i.id || '',
          title: i.title,
          quantity: i.quantity,
          price: i.price,
          image: imgPath
        };
      }),
      total: grandTotalLE,
      currency: 'LE'
    };

    fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newOrder)
    }).catch(err => console.error('Order API error:', err));

    // Send order details via WhatsApp to the owner (201130503073)
    const itemsList = cart.map(i => `- ${i.title} (x${i.quantity}) - ${formatPrice(i.price)}`).join('\n');
    const msg = encodeURIComponent(
      `🛍️ NEW MAISON SIGNATURE ORDER!\n\n` +
      `👤 Customer: ${firstName} ${lastName}\n` +
      `📞 Phone: ${phone}\n` +
      `📧 Email: ${email || 'N/A'}\n` +
      `📍 Address: ${address}${apartment ? `, ${apartment}` : ''}\n` +
      `🏙️ City / Governorate: ${city || ''} ${governorate}\n` +
      `📦 Shipping: ${shippingMethod === 'standard' ? `Standard (${formatPrice(100)})` : 'Free'}\n` +
      `💳 Payment: ${paymentMethod === 'cod' ? 'Cash on Delivery (COD)' : 'Online Payment'}\n\n` +
      `🛒 ITEMS:\n${itemsList}\n\n` +
      `💰 Grand Total: ${formatPrice(grandTotalLE)}`
    );
    window.open(`https://wa.me/201130503073?text=${msg}`, '_blank');

    // Proceed directly to Shopify secure checkout
    handleShopifyCheckout();
  };

  const handleShopifyCheckout = async () => {
    if (cart.length === 0) return;
    const mutation = `
      mutation cartCreate($lineItems: [CartLineInput!]) {
        cartCreate(input: { lines: $lineItems }) {
          cart {
            id
            checkoutUrl
          }
          userErrors {
            field
            message
          }
        }
      }
    `;

    const lineItems = cart.map(item => ({
      merchandiseId: item.variantId,
      quantity: item.quantity
    }));

    const data = await shopifyFetch(mutation, { lineItems });
    const checkoutUrl = data?.cartCreate?.cart?.checkoutUrl;

    if (checkoutUrl) {
      window.location.href = checkoutUrl;
    }
  };

  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex justify-end"
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="w-full max-w-lg bg-[#111111] h-full border-l border-white/10 flex flex-col p-6 overflow-y-auto"
          >
            <div className="flex justify-between items-center pb-6 border-b border-white/10">
              <h3 className="text-lg text-white tracking-widest" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                {checkoutStep === 'cart' ? `YOUR CART (${cart.reduce((a, c) => a + c.quantity, 0)})` : 'SECURE CHECKOUT'}
              </h3>
              <button onClick={() => { setCartOpen(false); setCheckoutStep('cart'); }} className="text-white/60 hover:text-white">
                <X size={20} />
              </button>
            </div>

            {checkoutStep === 'cart' ? (
              <>
                <div className="flex-1 py-6 space-y-4">
                  {cart.length === 0 ? (
                    <div className="text-center py-20 text-white/40 text-sm tracking-wide">
                      Your cart is currently empty.
                    </div>
                  ) : (
                    cart.map((item) => (
                      <div key={item.id} className="flex gap-4 items-center bg-white/5 p-4 rounded-lg border border-white/5">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-16 h-16 object-cover rounded"
                        />
                        <div className="flex-1">
                          <h4 className="text-sm text-white font-medium">{item.title}</h4>
                          <p className="text-xs text-[#C5A880] mt-1">{formatPrice(item.price)}</p>
                          <div className="flex items-center gap-3 mt-2">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="text-white/60 hover:text-white px-2 bg-white/10 rounded text-xs"
                            >
                              -
                            </button>
                            <span className="text-xs text-white">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="text-white/60 hover:text-white px-2 bg-white/10 rounded text-xs"
                            >
                              +
                            </button>
                          </div>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-white/40 hover:text-red-400 p-2 transition"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {cart.length > 0 && (
                  <div className="pt-6 border-t border-white/10">
                    <div className="flex justify-between text-white mb-4">
                      <span className="text-sm tracking-wider">Subtotal</span>
                      <span className="text-lg font-light text-[#C5A880]">{formatPrice(subtotalLE)}</span>
                    </div>
                    <button
                      onClick={() => setCheckoutStep('details')}
                      className="w-full py-4 bg-[#C5A880] text-black font-semibold tracking-[0.2em] uppercase text-xs hover:bg-[#b3976f] transition rounded shadow-xl"
                    >
                      Proceed to Secure Checkout
                    </button>
                  </div>
                )}
              </>
            ) : (
              <form onSubmit={handleCheckoutSubmit} className="flex-1 py-6 space-y-6 text-xs">
                {/* 1. Contact Information */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <h4 className="text-white font-medium uppercase tracking-widest text-[11px]">Contact Information</h4>
                    <span className="text-white/40 text-[10px]">Already have an account? Log in</span>
                  </div>
                  <div>
                    <div className="relative">
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Email address"
                        className="w-full bg-[#181818] border border-white/20 rounded p-3 text-white text-xs focus:border-[#C5A880] outline-none pr-10"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 cursor-pointer" title="We will send your order confirmation here">?</span>
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-white/70 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={emailOffers}
                      onChange={(e) => setEmailOffers(e.target.checked)}
                      className="accent-[#C5A880] rounded"
                    />
                    <span>Email me with news and offers</span>
                  </label>
                </div>

                {/* 2. Delivery Section */}
                <div className="space-y-3">
                  <h4 className="text-white font-medium uppercase tracking-widest text-[11px]">Delivery</h4>
                  <div>
                    <label className="block text-white/50 mb-1">Country/Region</label>
                    <select
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full bg-[#181818] border border-white/20 rounded p-3 text-white text-xs focus:border-[#C5A880] outline-none"
                    >
                      <option value="Egypt">Egypt</option>
                      <option value="United Arab Emirates">United Arab Emirates</option>
                      <option value="Saudi Arabia">Saudi Arabia</option>
                      <option value="United States">United States</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <input
                        type="text"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="First name"
                        className="w-full bg-[#181818] border border-white/20 rounded p-3 text-white text-xs focus:border-[#C5A880] outline-none"
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        required
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Last name"
                        className="w-full bg-[#181818] border border-white/20 rounded p-3 text-white text-xs focus:border-[#C5A880] outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Address"
                      className="w-full bg-[#181818] border border-white/20 rounded p-3 text-white text-xs focus:border-[#C5A880] outline-none"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      value={apartment}
                      onChange={(e) => setApartment(e.target.value)}
                      placeholder="Apartment, suite, etc. (optional)"
                      className="w-full bg-[#181818] border border-white/20 rounded p-3 text-white text-xs focus:border-[#C5A880] outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="City"
                        className="w-full bg-[#181818] border border-white/20 rounded p-3 text-white text-xs focus:border-[#C5A880] outline-none"
                      />
                    </div>
                    <div>
                      <select
                        value={governorate}
                        onChange={(e) => setGovernorate(e.target.value)}
                        className="w-full bg-[#181818] border border-white/20 rounded p-3 text-white text-xs focus:border-[#C5A880] outline-none"
                      >
                        <option value="Cairo">Cairo</option>
                        <option value="Giza">Giza</option>
                        <option value="Alexandria">Alexandria</option>
                        <option value="Dakahlia">Dakahlia</option>
                        <option value="Red Sea">Red Sea</option>
                        <option value="Beheira">Beheira</option>
                        <option value="Faiyum">Faiyum</option>
                        <option value="Gharbia">Gharbia</option>
                        <option value="Ismailia">Ismailia</option>
                        <option value="Aswan">Aswan</option>
                        <option value="Assiut">Assiut</option>
                        <option value="Luxor">Luxor</option>
                        <option value="New Valley">New Valley</option>
                        <option value="Marsa Matrouh">Marsa Matrouh</option>
                        <option value="Port Said">Port Said</option>
                        <option value="Suez">Suez</option>
                        <option value="Menofia">Menofia</option>
                        <option value="Qalyubia">Qalyubia</option>
                        <option value="Sharqia">Sharqia</option>
                        <option value="Kafr El-Sheikh">Kafr El-Sheikh</option>
                        <option value="Damietta">Damietta</option>
                        <option value="Beni Suef">Beni Suef</option>
                        <option value="Minya">Minya</option>
                        <option value="Sohag">Sohag</option>
                        <option value="Qena">Qena</option>
                        <option value="South Sinai">South Sinai</option>
                        <option value="North Sinai">North Sinai</option>
                      </select>
                    </div>
                    <div>
                      <input
                        type="text"
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        placeholder="Postal code (opt.)"
                        className="w-full bg-[#181818] border border-white/20 rounded p-3 text-white text-xs focus:border-[#C5A880] outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <div className="relative">
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Phone"
                        className="w-full bg-[#181818] border border-white/20 rounded p-3 text-white text-xs focus:border-[#C5A880] outline-none pr-10"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 cursor-pointer" title="Required for delivery updates">?</span>
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-white/70 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={saveInfo}
                      onChange={(e) => setSaveInfo(e.target.checked)}
                      className="accent-[#C5A880] rounded"
                    />
                    <span>Save this information for next time</span>
                  </label>
                </div>

                {/* 3. Shipping Method Section */}
                <div className="space-y-3">
                  <h4 className="text-white font-medium uppercase tracking-widest text-[11px]">Shipping Method</h4>
                  <div className="bg-[#181818] border border-[#C5A880]/50 rounded p-3 flex justify-between items-center">
                    <label className="flex items-center gap-3 text-white cursor-pointer">
                      <input type="radio" checked readOnly className="accent-[#C5A880]" />
                      <span>Standard Courier Delivery</span>
                    </label>
                    <span className="text-[#C5A880] font-medium">LE 100.00</span>
                  </div>
                </div>

                {/* 4. Payment Section */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <h4 className="text-white font-medium uppercase tracking-widest text-[11px]">Payment</h4>
                    <span className="text-white/40 text-[10px]">🔒 All transactions are secure and encrypted.</span>
                  </div>
                  <div className="bg-[#181818] border border-[#C5A880]/50 rounded p-3 flex items-center justify-between">
                    <label className="flex items-center gap-3 text-white cursor-pointer">
                      <input type="radio" checked readOnly className="accent-[#C5A880]" />
                      <span>Cash on Delivery (COD)</span>
                    </label>
                    <span className="text-white/40 text-[10px]">Pay upon delivery</span>
                  </div>
                </div>

                {/* 5. Billing Address Section */}
                <div className="space-y-3">
                  <h4 className="text-white font-medium uppercase tracking-widest text-[11px]">Billing Address</h4>
                  <div className="bg-[#181818] border border-white/20 rounded p-3">
                    <label className="flex items-center gap-3 text-white cursor-pointer">
                      <input
                        type="radio"
                        checked={billingSame}
                        onChange={() => setBillingSame(true)}
                        className="accent-[#C5A880]"
                      />
                      <span>Same as shipping address</span>
                    </label>
                  </div>
                </div>

                {/* Summary & Submit */}
                <div className="pt-4 border-t border-white/10 space-y-3">
                  <div className="flex justify-between text-white/70">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotalLE)}</span>
                  </div>
                  <div className="flex justify-between text-white/70">
                    <span>Shipping</span>
                    <span>{shippingLE === 0 ? 'Free' : formatPrice(shippingLE)}</span>
                  </div>
                  <div className="flex justify-between text-white text-sm font-semibold pt-2 border-t border-white/10">
                    <span>Total</span>
                    <span className="text-[#C5A880]">{formatPrice(grandTotalLE)}</span>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-4 bg-[#C5A880] text-black font-semibold tracking-[0.2em] uppercase text-xs hover:bg-[#b3976f] transition rounded shadow-2xl mt-4"
                  >
                    Complete Order
                  </button>
                  <button
                    type="button"
                    onClick={() => setCheckoutStep('cart')}
                    className="w-full py-2 text-white/50 hover:text-white text-xs tracking-widest uppercase transition"
                  >
                    Return to Cart
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Hero Section
const HeroSection = ({ onShopClick, onOpenAllProducts }) => {
  const videoRef = useRef(null);
  const [customVideo, setCustomVideo] = useState(() => localStorage.getItem('maison_hero_video') || '/hero-video.mp4');

  useEffect(() => {
    async function fetchSettings() {
      try {
        const res = await fetch(`/settings.json?t=${Date.now()}`);
        if (res.ok) {
          const data = await res.json();
          if (data && data.heroVideo) {
            setCustomVideo(data.heroVideo);
            localStorage.setItem('maison_hero_video', data.heroVideo);
          }
        }
      } catch (e) {
        // fallback
      }
    }
    fetchSettings();
  }, []);

  useEffect(() => {
    const handleStorage = () => {
      const vid = localStorage.getItem('maison_hero_video');
      if (vid) setCustomVideo(vid);
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.muted = true;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          const handleUserInteraction = () => {
            video.play();
            window.removeEventListener('click', handleUserInteraction);
            window.removeEventListener('touchstart', handleUserInteraction);
          };
          window.addEventListener('click', handleUserInteraction);
          window.addEventListener('touchstart', handleUserInteraction);
        });
      }
    }
  }, [customVideo]);

  return (
    <section className="relative w-full h-[92vh] flex flex-col items-center justify-center overflow-hidden bg-black">
      {/* Background Video */}
      <video
        ref={videoRef}
        key={customVideo}
        autoPlay
        loop
        muted
        playsInline
        webkit-playsinline="true"
        x5-playsinline="true"
        preload="auto"
        onError={(e) => console.error("Video error:", e)}
        onLoadedData={() => console.log("Video loaded successfully")}
        className="absolute inset-0 w-full h-full object-cover z-0 opacity-90 will-change-transform"
        style={{ transform: 'translate3d(0,0,0)' }}
      >
        <source src={customVideo} type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-[#050505] z-10 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
        className="relative z-10 text-center px-6 max-w-4xl mx-auto mt-10"
      >
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="text-xs md:text-sm text-[#C5A880] tracking-[0.4em] uppercase mb-4 font-medium"
        >
          MAISON SIGNATURE — EST. 2026
        </motion.p>

        <h2
          className="text-5xl sm:text-7xl md:text-8xl text-white mb-6 tracking-tight leading-none"
          style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 300 }}
        >
          The Tie, Reimagined.
        </h2>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="mb-6"
        >
          <p
            className="text-2xl md:text-3xl text-[#C5A880]/90 italic font-light tracking-wide"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            Where absolute elegance meets effortless intention
          </p>
        </motion.div>

        <p className="text-sm md:text-base text-white/60 mb-12 tracking-[0.25em] uppercase font-light">
          Elegance, simplified.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
          <MagneticButton
            href="#brands"
            className="w-full sm:w-auto px-8 py-4 rounded-full border border-white/30 bg-white/5 backdrop-blur-md text-white text-xs tracking-[0.2em] uppercase font-medium transition-all shadow-xl hover:bg-white/15 inline-block"
          >
            SHOP BY BRAND
          </MagneticButton>
          <MagneticButton
            onClick={onOpenAllProducts}
            className="w-full sm:w-auto px-8 py-4 rounded-full border border-[#C5A880] bg-[#C5A880]/10 backdrop-blur-md text-[#C5A880] hover:text-black hover:bg-[#C5A880] text-xs tracking-[0.2em] uppercase font-medium transition-all shadow-xl"
          >
            VIEW ALL PRODUCTS
          </MagneticButton>
        </div>
      </motion.div>

      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-12 z-20 will-change-transform"
      >
        <MagneticButton
          href="#brands"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-black/80 border border-[#C5A880]/40 text-white text-xs tracking-[0.2em] uppercase hover:bg-black hover:border-[#C5A880] transition-all shadow-2xl backdrop-blur-md"
        >
          <span>✨ Luxury Designer Ties</span>
        </MagneticButton>
      </motion.div>
    </section>
  );
};

// 3D Tilt Card Component for Shop by Brand
const TiltCard = ({ brand, isSelected, liveCount, onClick }) => {
  const cardRef = useRef(null);
  const glareRef = useRef(null);
  const rafId = useRef(null);

  useEffect(() => {
    const card = cardRef.current;
    const glare = glareRef.current;
    if (!card) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let bounds = card.getBoundingClientRect();
    let isInteracting = false;

    const updateBounds = () => {
      bounds = card.getBoundingClientRect();
    };

    window.addEventListener('resize', updateBounds, { passive: true });
    window.addEventListener('scroll', updateBounds, { passive: true });

    let currentRX = 0;
    let currentRY = 0;
    let targetRX = 0;
    let targetRY = 0;
    let currentScale = 1;
    let targetScale = 1;
    let glareX = 50;
    let glareY = 50;
    let glareOpacity = 0;
    let targetGlareOpacity = 0;

    const animate = () => {
      currentRX += (targetRX - currentRX) * 0.2;
      currentRY += (targetRY - currentRY) * 0.2;
      currentScale += (targetScale - currentScale) * 0.2;
      glareOpacity += (targetGlareOpacity - glareOpacity) * 0.2;

      card.style.transform = `perspective(800px) rotateX(${currentRX.toFixed(2)}deg) rotateY(${currentRY.toFixed(2)}deg) scale(${currentScale.toFixed(3)})`;

      if (glare) {
        glare.style.background = `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0) 80%)`;
        glare.style.opacity = glareOpacity.toFixed(2);
      }

      if (isInteracting || Math.abs(targetRX - currentRX) > 0.01 || Math.abs(targetRY - currentRY) > 0.01 || Math.abs(targetScale - currentScale) > 0.001 || Math.abs(targetGlareOpacity - glareOpacity) > 0.01) {
        rafId.current = requestAnimationFrame(animate);
      } else {
        rafId.current = null;
      }
    };

    const handleMove = (clientX, clientY) => {
      const x = clientX - bounds.left;
      const y = clientY - bounds.top;

      const centerX = bounds.width / 2;
      const centerY = bounds.height / 2;

      const relX = (x - centerX) / centerX;
      const relY = (y - centerY) / centerY;

      targetRX = -relY * 12;
      targetRY = relX * 12;
      targetScale = 1.04;

      glareX = (x / bounds.width) * 100;
      glareY = (y / bounds.height) * 100;
      targetGlareOpacity = 1;

      if (!rafId.current) {
        rafId.current = requestAnimationFrame(animate);
      }
    };

    const handleMouseMove = (e) => {
      isInteracting = true;
      handleMove(e.clientX, e.clientY);
    };

    const handleMouseLeave = () => {
      isInteracting = false;
      targetRX = 0;
      targetRY = 0;
      targetScale = 1;
      targetGlareOpacity = 0;
      if (!rafId.current) {
        rafId.current = requestAnimationFrame(animate);
      }
    };

    const handleTouchStart = (e) => {
      isInteracting = true;
      updateBounds();
      if (e.touches && e.touches[0]) {
        handleMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const handleTouchMove = (e) => {
      if (e.touches && e.touches[0]) {
        handleMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const handleTouchEnd = () => {
      isInteracting = false;
      targetRX = 0;
      targetRY = 0;
      targetScale = 1;
      targetGlareOpacity = 0;
      if (!rafId.current) {
        rafId.current = requestAnimationFrame(animate);
      }
    };

    card.addEventListener('mousemove', handleMouseMove);
    card.addEventListener('mouseleave', handleMouseLeave);
    card.addEventListener('touchstart', handleTouchStart, { passive: true });
    card.addEventListener('touchmove', handleTouchMove, { passive: true });
    card.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('resize', updateBounds);
      window.removeEventListener('scroll', updateBounds);
      card.removeEventListener('mousemove', handleMouseMove);
      card.removeEventListener('mouseleave', handleMouseLeave);
      card.removeEventListener('touchstart', handleTouchStart);
      card.removeEventListener('touchmove', handleTouchMove);
      card.removeEventListener('touchend', handleTouchEnd);
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, []);

  return (
    <button
      ref={cardRef}
      onClick={onClick}
      style={{
        transformStyle: 'preserve-3d',
        transition: 'transform 400ms cubic-bezier(0.03, 0.98, 0.52, 0.99), border-color 0.3s, box-shadow 0.3s'
      }}
      className={`group relative aspect-[4/3] backdrop-blur-md border rounded overflow-hidden p-0 flex flex-col items-center justify-center cursor-pointer ${
        isSelected ? 'border-[#C5A880] ring-2 ring-[#C5A880]/50 shadow-2xl' : 'border-white/10 hover:border-[#C5A880]/50'
      }`}
    >
      <img
        src={brand.logo}
        alt={brand.name}
        loading="eager"
        fetchPriority="high"
        className="absolute inset-0 w-full h-full object-cover z-0 transition-transform duration-500 group-hover:scale-105"
        style={{ transform: 'translateZ(0px)' }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10 pointer-events-none" />
      <div
        ref={glareRef}
        className="absolute inset-0 z-20 pointer-events-none transition-opacity duration-300 rounded"
        style={{ opacity: 0 }}
      />
      <div className="relative z-30 flex items-center justify-center pb-3 w-full mt-auto" style={{ transform: 'translateZ(30px)' }}>
        <span className="text-[#C5A880] text-xs font-medium tracking-[0.2em] uppercase bg-black/60 px-3 py-1 rounded-full border border-white/10 backdrop-blur-sm shadow-lg">
          {liveCount} {liveCount === 1 ? 'Piece' : 'Pieces'}
        </span>
      </div>
    </button>
  );
};

// Brand Filter Section
const BrandFilterSection = ({ selectedBrand, onBrandSelect, products = [] }) => {
  const getBrandCount = (brandName) => {
    let brandKey = brandName;
    if (brandKey === 'FERRAGAMO') brandKey = 'Salvatore Ferragamo';
    const normalizeStr = (str) => (str || '').normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    const matches = products.filter(p => normalizeStr(p.brand) === normalizeStr(brandKey));
    return matches.length;
  };

  return (
    <section id="brands" className="bg-[#0a0a0a] py-20 px-6 border-y border-white/10">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-xs uppercase tracking-[0.3em] text-[#C5A880] mb-3 font-medium">CURATED LUXURY</p>
          <h2
            className="text-4xl md:text-5xl text-white mb-4 tracking-wide"
            style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 300 }}
          >
            SHOP BY BRAND
          </h2>
          <p className="text-white/50 text-sm tracking-wide">Timeless elegance from the world's most prestigious Maisons</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {BRANDS.map((brand) => {
            const isSelected = selectedBrand?.name === brand.name;
            const liveCount = products.length > 0 ? getBrandCount(brand.name) : brand.count;
            return (
              <TiltCard
                key={brand.name}
                brand={brand}
                isSelected={isSelected}
                liveCount={liveCount}
                onClick={() => onBrandSelect(brand)}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
};

const ProductQuickView = ({ product, isOpen, onClose, addToCart }) => {
  const { currency, formatPrice, convertPrice } = useCurrency();
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [hasBox, setHasBox] = useState(false); // No Box as default
  const [zoomModalOpen, setZoomModalOpen] = useState(false);

  useEffect(() => {
    if (product?.images) {
      product.images.forEach(img => {
        const i = new Image();
        i.src = img;
      });
    }
    if (product?.colors) {
      product.colors.forEach(col => {
        const i = new Image();
        i.src = col.image;
      });
    }
  }, [product]);

  if (!isOpen || !product) return null;

  const images = product.colors
    ? product.colors.map(c => c.image)
    : (product.images || [product.image]);

  const activeImage = product.colors
    ? product.colors[selectedColorIndex].image
    : images[activeImgIndex] || product.image;

  const activeColorName = product.colors ? product.colors[selectedColorIndex].name : '';
  const basePrice = parseFloat(product.price);
  const boxPriceVal = product.boxPrice ? parseFloat(product.boxPrice) : (basePrice + 200.00);
  const unitPrice = hasBox ? boxPriceVal : basePrice;

  const handleAddToCart = () => {
    if (product.soldOut) return;
    addToCart({
      ...product,
      image: activeImage,
      title: activeColorName
        ? `${product.title} (${activeColorName})${hasBox ? ' [With Luxury Box]' : ' [No Box]'}`
        : `${product.title}${hasBox ? ' [With Luxury Box]' : ' [No Box]'}`,
      price: unitPrice.toFixed(2),
      quantity: quantity
    });
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/90 overflow-y-auto px-4 py-8 pb-24 md:flex md:items-center md:justify-center"
        style={{ WebkitOverflowScrolling: 'touch' }}
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-[#111111] border border-white/10 rounded-2xl max-w-4xl w-full mx-auto grid grid-cols-1 md:grid-cols-2 shadow-2xl relative overflow-hidden"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-30 text-white/60 hover:text-white bg-black/40 hover:bg-black p-2 rounded-full transition"
          >
            <X size={20} />
          </button>

          {/* Image gallery side */}
          <div
            className="relative aspect-[4/5] bg-black/40 flex items-center justify-center overflow-hidden cursor-zoom-in group/img"
            onClick={() => setZoomModalOpen(true)}
          >
            <img
              key={activeImage}
              src={activeImage}
              alt={product.title}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              onError={(e) => {
                if (!e.target.dataset.triedFallback) {
                  e.target.dataset.triedFallback = 'true';
                  e.target.src = decodeURIComponent(activeImage);
                }
              }}
              className="w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-105"
            />
            {product.soldOut && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center z-30 pointer-events-none">
                <span className="px-5 py-2.5 bg-black/80 border border-white/30 text-white font-semibold text-xs tracking-[0.25em] uppercase rounded-full shadow-2xl">
                  Sold Out
                </span>
              </div>
            )}
            <div className="absolute top-4 left-4 bg-black/70 backdrop-blur-md px-3 py-1 rounded-full text-[10px] text-[#C5A880] uppercase tracking-widest border border-white/20 opacity-80 group-hover/img:opacity-100 transition flex items-center gap-1.5 z-20 pointer-events-none">
              <span>🔍 Click to Zoom</span>
            </div>
            {images.length > 1 && !product.colors && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-20 bg-black/60 px-3 py-1.5 rounded-full backdrop-blur-md" onClick={(e) => e.stopPropagation()}>
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImgIndex(idx)}
                    className={`w-12 h-12 rounded overflow-hidden border transition-all ${idx === activeImgIndex ? 'border-[#C5A880] scale-105 ring-1 ring-[#C5A880]' : 'border-white/20 opacity-60 hover:opacity-100'}`}
                  >
                    <img src={img} alt="thumb" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Fullscreen Zoom Lightbox Modal */}
          {zoomModalOpen && (
            <div
              className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-4 cursor-zoom-out"
              onClick={() => setZoomModalOpen(false)}
            >
              <button
                onClick={() => setZoomModalOpen(false)}
                className="absolute top-6 right-6 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-3 rounded-full transition z-50"
              >
                <X size={24} />
              </button>
              <div className="relative max-w-5xl max-h-[90vh] w-full h-full flex items-center justify-center overflow-auto" onClick={(e) => e.stopPropagation()}>
                <img
                  src={activeImage}
                  alt={product.title}
                  className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl cursor-grab active:cursor-grabbing"
                  style={{ transform: 'scale(1.5)', transition: 'transform 0.3s ease' }}
                  onClick={(e) => {
                    const currentScale = e.currentTarget.style.transform;
                    e.currentTarget.style.transform = currentScale.includes('1.5') ? 'scale(2.5)' : 'scale(1.5)';
                  }}
                />
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-black/80 px-4 py-2 rounded-full border border-white/20 text-[11px] text-[#C5A880] tracking-widest uppercase backdrop-blur-md pointer-events-none">
                  Click image to toggle zoom • Inspect silk jacquard weave
                </div>
              </div>
            </div>
          )}

          {/* Product details side */}
          <div className="p-8 md:p-10 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs uppercase tracking-[0.3em] text-[#C5A880] font-medium">
                  {product.brand || 'MAISON SIGNATURE'}
                </span>
                <span className="text-[10px] uppercase tracking-widest bg-[#C5A880]/10 text-[#C5A880] border border-[#C5A880]/30 px-2.5 py-0.5 rounded-full">
                  Handcrafted Luxury
                </span>
              </div>

              <h2 className="text-2xl md:text-3xl text-white font-light tracking-wide mb-3" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                {product.title}
              </h2>

              <div className="flex items-center gap-4 mb-6">
                <span className="text-xl text-[#C5A880] font-semibold">{formatPrice(unitPrice)}</span>
                {product.originalPrice && (
                  <span className="text-white/40 text-sm line-through">{formatPrice(product.originalPrice)}</span>
                )}
              </div>

              <p className="text-white/60 text-xs md:text-sm leading-relaxed mb-6">
                Exquisitely woven from 100% pure jacquard silk. Designed for the discerning gentleman seeking absolute elegance, pristine drape, and timeless sophistication.
              </p>

              {/* Packaging Options: With Box vs No Box (Default) */}
              <div className="mb-6">
                <label className="block text-xs uppercase tracking-[0.2em] text-white/70 mb-2">
                  Packaging <span className="text-[#C5A880] font-medium">(No Box as Default)</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setHasBox(false)}
                    className={`py-3 px-4 rounded border text-xs tracking-wider uppercase transition-all flex items-center justify-center gap-2 ${
                      !hasBox
                        ? 'border-[#C5A880] bg-[#C5A880]/10 text-white font-semibold ring-1 ring-[#C5A880]'
                        : 'border-white/10 bg-white/5 text-white/70 hover:border-white/30'
                    }`}
                  >
                    <span>No Box (Default)</span>
                  </button>
                  <button
                    onClick={() => setHasBox(true)}
                    className={`py-3 px-4 rounded border text-xs tracking-wider uppercase transition-all flex items-center justify-center gap-2 ${
                      hasBox
                        ? 'border-[#C5A880] bg-[#C5A880]/10 text-white font-semibold ring-1 ring-[#C5A880]'
                        : 'border-white/10 bg-white/5 text-white/70 hover:border-white/30'
                    }`}
                  >
                    <span>With Gift Box ({formatPrice(boxPriceVal)})</span>
                  </button>
                </div>
              </div>

              {product.colors && product.colors.length > 1 && (
                <div className="mb-6">
                  <label className="block text-xs uppercase tracking-[0.2em] text-white/70 mb-2">
                    Color Variant: <span className="text-[#C5A880] font-medium">{activeColorName}</span>
                  </label>
                  <div className="flex gap-3">
                    {product.colors.map((col, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedColorIndex(idx)}
                        className={`flex items-center gap-2 px-3 py-2 rounded border text-xs tracking-wider transition-all ${idx === selectedColorIndex ? 'border-[#C5A880] bg-[#C5A880]/10 text-white' : 'border-white/10 bg-white/5 text-white/70 hover:border-white/30'}`}
                      >
                        <span className="w-3.5 h-3.5 rounded-full border border-white/20" style={{ backgroundColor: col.hex }} />
                        {col.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2 mb-8 text-xs text-white/70 border-t border-b border-white/10 py-4">
                {product.specifications ? (
                  Object.entries(product.specifications).map(([key, val]) => (
                    <div key={key} className="flex justify-between"><span>{key}:</span> <span className="text-white font-medium">{val}</span></div>
                  ))
                ) : (
                  <>
                    <div className="flex justify-between"><span>Material:</span> <span className="text-white font-medium">100% Pure Jacquard Silk</span></div>
                    <div className="flex justify-between"><span>Width:</span> <span className="text-white font-medium">7.5 CM</span></div>
                    <div className="flex justify-between"><span>Length:</span> <span className="text-white font-medium">147 CM</span></div>
                  </>
                )}
                <div className="flex justify-between"><span>Packaging:</span> <span className="text-white font-medium">{hasBox ? 'With Luxury Gift Box' : 'Without Box (Default)'}</span></div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-white/20 rounded bg-white/5">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-3 py-2.5 text-white/70 hover:text-white">-</button>
                  <span className="px-4 text-sm text-white font-medium">{quantity}</span>
                  <button onClick={() => setQuantity(quantity + 1)} className="px-3 py-2.5 text-white/70 hover:text-white">+</button>
                </div>
                <button
                  onClick={handleAddToCart}
                  disabled={product.soldOut}
                  className={`flex-1 py-4 font-semibold tracking-[0.2em] uppercase text-xs transition shadow-xl rounded ${
                    product.soldOut ? 'bg-white/20 text-white/50 cursor-not-allowed' : 'bg-[#C5A880] text-black hover:bg-[#b3976f]'
                  }`}
                >
                  {product.soldOut ? 'Sold Out' : `Add to Secure Cart — ${formatPrice(unitPrice * quantity)}`}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

const ProductItem = ({ product, addToCart, onQuickView, index }) => {
  const { formatPrice } = useCurrency();
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [currentImgIndex, setCurrentImgIndex] = useState(0);

  useEffect(() => {
    if (product?.images) {
      product.images.forEach(img => {
        const i = new Image();
        i.src = img;
      });
    }
    if (product?.colors) {
      product.colors.forEach(col => {
        const i = new Image();
        i.src = col.image;
      });
    }
  }, [product]);

  const activeImage = product.colors
    ? product.colors[selectedColorIndex].image
    : (product.images && product.images.length > 0 ? product.images[currentImgIndex] : product.image);

  const activeColorName = product.colors ? product.colors[selectedColorIndex].name : '';

  const nextImage = (e) => {
    e.stopPropagation();
    if (product.images && product.images.length > 1) {
      setCurrentImgIndex((prev) => (prev + 1) % product.images.length);
    }
  };

  const prevImage = (e) => {
    e.stopPropagation();
    if (product.images && product.images.length > 1) {
      setCurrentImgIndex((prev) => (prev - 1 + product.images.length) % product.images.length);
    }
  };

  const nextColor = (e) => {
    e.stopPropagation();
    if (product.colors && product.colors.length > 1) {
      setSelectedColorIndex((prev) => (prev + 1) % product.colors.length);
    }
  };

  const prevColor = (e) => {
    e.stopPropagation();
    if (product.colors && product.colors.length > 1) {
      setSelectedColorIndex((prev) => (prev - 1 + product.colors.length) % product.colors.length);
    }
  };

  return (
    <div
      onClick={() => onQuickView(product)}
      className="flex-shrink-0 w-72 md:w-80 group cursor-pointer snap-start transition-transform duration-300 hover:-translate-y-1.5 will-change-transform"
      style={{ backfaceVisibility: 'hidden', perspective: 1000, transform: 'translate3d(0,0,0)' }}
    >
      <div className="relative aspect-[4/5] mb-4 overflow-hidden rounded bg-[#161616]" style={{ willChange: 'transform', transform: 'translate3d(0,0,0)' }}>
        <img
          key={activeImage}
          src={activeImage}
          alt={product.title}
          loading={index < 4 ? "eager" : "lazy"}
          fetchPriority={index < 4 ? "high" : "low"}
          decoding="async"
          width="320"
          height="400"
          onError={(e) => {
            console.error('Failed to load image:', activeImage);
            if (!e.target.dataset.triedFallback) {
              e.target.dataset.triedFallback = 'true';
              e.target.src = decodeURIComponent(activeImage);
            }
          }}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 bg-[#1a1a1a]"
        />

        {product.images && product.images.length > 1 && !product.colors && (
          <>
            <button
              onClick={prevImage}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-20 shadow-lg"
              aria-label="Previous angle"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={nextImage}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-20 shadow-lg"
              aria-label="Next angle"
            >
              <ChevronRight size={16} />
            </button>

            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-20 bg-black/40 px-2 py-1 rounded-full backdrop-blur-sm">
              {product.images.map((_, idx) => (
                <button
                  key={idx}
                  onClick={(e) => { e.stopPropagation(); setCurrentImgIndex(idx); }}
                  className={`w-1.5 h-1.5 rounded-full transition-all ${idx === currentImgIndex ? 'bg-[#C5A880] w-3' : 'bg-white/50'}`}
                  aria-label={`Go to angle ${idx + 1}`}
                />
              ))}
            </div>
          </>
        )}

        {product.colors && product.colors.length > 1 && (
          <>
            <button
              onClick={prevColor}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-20 shadow-lg"
              aria-label="Previous color"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={nextColor}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-20 shadow-lg"
              aria-label="Next color"
            >
              <ChevronRight size={16} />
            </button>

            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20 bg-black/60 px-3 py-1 rounded-full backdrop-blur-sm">
              <span className="text-[10px] text-[#C5A880] uppercase tracking-wider">{activeColorName}</span>
            </div>
          </>
        )}

        {product.soldOut && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center z-30 pointer-events-none">
            <span className="px-4 py-2 bg-black/80 border border-white/30 text-white font-semibold text-xs tracking-[0.25em] uppercase rounded-full shadow-2xl">
              Sold Out
            </span>
          </div>
        )}

        <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6 z-10 pointer-events-none">
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (product.soldOut) return;
              addToCart({ ...product, image: activeImage, title: activeColorName ? `${product.title} (${activeColorName})` : product.title });
            }}
            disabled={product.soldOut}
            className={`w-full py-3 text-xs font-semibold tracking-[0.2em] uppercase transition-colors pointer-events-auto shadow-xl ${
              product.soldOut ? 'bg-white/20 text-white/50 cursor-not-allowed' : 'bg-white text-black hover:bg-[#C5A880]'
            }`}
          >
            {product.soldOut ? 'Sold Out' : 'Add to Cart'}
          </button>
        </div>
      </div>

      <h3 className="text-sm text-white/90 font-light tracking-wide mb-1 group-hover:text-[#C5A880] transition-colors">
        {product.title}
      </h3>

      {product.colors && product.colors.length > 1 && (
        <div className="flex items-center gap-2 mb-2">
          <span className="text-[10px] text-white/50 uppercase tracking-widest">Color: {activeColorName}</span>
          <div className="flex gap-1.5 ml-auto">
            {product.colors.map((col, idx) => (
              <button
                key={idx}
                onClick={(e) => { e.stopPropagation(); setSelectedColorIndex(idx); }}
                className={`w-4 h-4 rounded-full border transition-all ${idx === selectedColorIndex ? 'border-[#C5A880] scale-110 ring-1 ring-[#C5A880]' : 'border-white/20 hover:border-white'}`}
                style={{ backgroundColor: col.hex }}
                title={col.name}
              />
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-3 items-center mt-2">
        <span className="text-white font-medium text-sm">{formatPrice(product.price)}</span>
        {product.originalPrice && (
          <span className="text-white/40 text-xs line-through">{formatPrice(product.originalPrice)}</span>
        )}
      </div>
    </div>
  );
};

// Shop By Collection Section (Dynamic Brand Products)
const ShopByCollection = ({ selectedBrand, addToCart, onQuickView }) => {
  const containerRef = useRef(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

    useEffect(() => {
    async function loadBrandProducts() {
      setLoading(true);
      if (!selectedBrand) return;
      if (containerRef.current) {
        containerRef.current.scrollLeft = 0;
      }

      try {
        const res = await fetch(`/products.json?t=${Date.now()}`);
        const allProducts = await res.json();

        let brandKey = selectedBrand.name;
        if (brandKey === 'FERRAGAMO') brandKey = 'Salvatore Ferragamo';

        const normalizeStr = (str) => (str || '').normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

        const filtered = allProducts.filter(p => normalizeStr(p.brand) === normalizeStr(brandKey));
        setProducts(filtered);
        containerRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
      } catch (error) {
        console.error('Error loading products.json:', error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    }
    loadBrandProducts();
  }, [selectedBrand]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        el.scrollBy({
          left: e.deltaY * 1.2,
          behavior: 'smooth',
        });
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
    };
  }, [loading, selectedBrand]);

  const scroll = (direction) => {
    if (containerRef.current) {
      const scrollAmount = 344;
      containerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  const handleWheel = (e) => {
    if (containerRef.current && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      containerRef.current.scrollBy({
        left: e.deltaY * 1.2,
        behavior: 'smooth',
      });
    }
  };

  const handleScroll = () => {
    if (containerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = containerRef.current;
      const progress = (scrollLeft / (scrollWidth - clientWidth)) * 100;
      setScrollProgress(isNaN(progress) ? 0 : progress);
    }
  };

  if (!selectedBrand) return null;

  return (
    <section id="collection" className="bg-[#050505] py-28 px-6 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-xs uppercase tracking-[0.3em] text-[#C5A880] mb-3 font-medium">CURATED COLLECTION</p>
          <h2
            className="text-4xl md:text-5xl text-white mb-4 tracking-wide"
            style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 300 }}
          >
            {selectedBrand.name} TIES ({products.length > 0 ? products.length : selectedBrand.count})
          </h2>
          <p className="text-white/50 text-sm tracking-wide">Handcrafted jacquard silk with immaculate finish</p>
        </div>

        {loading ? (
          <div className="text-center py-20 text-white/50 tracking-widest text-sm">Loading collection...</div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-white/60 text-sm tracking-widest uppercase mb-2">Exclusive Collection</p>
            <h3 className="text-2xl text-[#C5A880] font-light tracking-wide" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
              New curated masterpieces arriving soon.
            </h3>
          </div>
        ) : (
          <div className="relative px-4 sm:px-12">
            {/* Left Scroll Button */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => scroll('left')}
              className="absolute left-0 top-[45%] -translate-y-1/2 z-20 p-3.5 bg-[#111111]/90 hover:bg-[#111111] text-[#C5A880] rounded-full transition-all border border-[#C5A880]/40 shadow-[0_4px_20px_rgba(0,0,0,0.8)] backdrop-blur-md"
              aria-label="Scroll left"
            >
              <ChevronLeft size={20} />
            </motion.button>

            {/* Right Scroll Button */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => scroll('right')}
              className="absolute right-0 top-[45%] -translate-y-1/2 z-20 p-3.5 bg-[#111111]/90 hover:bg-[#111111] text-[#C5A880] rounded-full transition-all border border-[#C5A880]/40 shadow-[0_4px_20px_rgba(0,0,0,0.8)] backdrop-blur-md"
              aria-label="Scroll right"
            >
              <ChevronRight size={20} />
            </motion.button>

            <div
              ref={containerRef}
              onScroll={handleScroll}
              onWheel={handleWheel}
              className="flex gap-6 overflow-x-auto scrollbar-none pb-6 snap-x snap-loose will-change-transform"
              style={{
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
                transform: 'translate3d(0,0,0)',
                backfaceVisibility: 'hidden',
                perspective: 1000
              }}
            >
              {products.map((product, idx) => (
                <ProductItem key={product.id} product={product} addToCart={addToCart} onQuickView={onQuickView} index={idx} />
              ))}
            </div>

            <div className="flex items-center justify-between mt-10 pt-6 border-t border-white/10 px-2">
              <div className="hidden sm:block flex-1 mr-12 h-[2px] bg-white/10 relative overflow-hidden">
                <motion.div
                  className="h-full bg-[#C5A880]"
                  style={{ width: `${scrollProgress}%` }}
                />
              </div>

              <span className="text-white/40 text-xs tracking-[0.2em] uppercase mx-auto sm:mx-0">EXPLORE</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

// Find Your Perfect Tie Component with 1 Button and Modal for exact 16 ties from C:\Users\Elmasrypc\Desktop\matching\matching ties
const FindYourPerfectTie = ({ addToCart, onQuickView }) => {
  const { formatPrice } = useCurrency();
  const [modalOpen, setModalOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedTieIndex, setSelectedTieIndex] = useState(0);
  const [activeMatchingIndex, setActiveMatchingIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState(0);

  // Preload thumbs and look images for instant rendering
  useEffect(() => {
    matchingTies.forEach(tie => {
      const thumb = new Image();
      thumb.src = tie.thumbImage || tie.tieImage;
      tie.matchingLooks?.forEach(look => {
        const lookImg = new Image();
        lookImg.src = look.image;
      });
    });
  }, []);

  // Reset active matching index when selected tie changes
  useEffect(() => {
    setActiveMatchingIndex(0);
  }, [selectedTieIndex]);

  const matchingTies = [
    {
      name: "DIOR - Striped CD Icon Silk Tie",
      tieImage: "/products/DIOR/01-striped-cd-icon-silk-tie/DIOR%20-%20STRIPED%20CD%20ICON%20SILK%20TIE.jpg",
      thumbImage: "/matching-thumbs/tie-thumb-1.webp",
      matchingLooks: [
        { label: "Look 1", image: "/matching/8b571844-2e70-49aa-8228-e7d0679616af.jpg" },
        { label: "Look 2", image: "/matching/74dab8e0-0109-4480-a7dc-2755d9107bd0.jpg" },
        { label: "Look 3", image: "/matching/30319d81-b813-4b22-85b5-08181ac54ca3.jpg" }
      ],
      title: "DIOR - Striped CD Icon Silk Tie",
      price: "1400.00",
      currency: "LE"
    },
    {
      name: "GUCCI - Navy and Green GG Silk Jacquard",
      tieImage: "/products/GUCCI/01-navy-green-gg-silk-jacquard-tie/GUCCI%20-%20Navy%20and%20Green%20GG%20SILKJACQUARD%20TIE.jpg",
      thumbImage: "/matching-thumbs/tie-thumb-2.webp",
      matchingLooks: [
        { label: "Look 1", image: "/matching/e475c486-ddd4-4f46-923a-4d664a5b45b3.jpg" },
        { label: "Look 2", image: "/matching/814b03c4-9503-4f33-9a3b-2d0b73021f56.jpg" },
        { label: "Look 3", image: "/matching/watermarked_img_11387676837491808454.jpg" }
      ],
      title: "GUCCI - Navy and Green GG Silk Jacquard Tie",
      price: "1400.00",
      currency: "LE"
    },
    {
      name: "GUCCI - Bee Stripped Silk Tie (Navy and Blue)",
      tieImage: "/products/GUCCI/18-navy-bee-stripped-silk-tie/GUCCI%20-%20Navy%20BEE%20STRIPPED%20SILK%20TIE.jpg",
      matchingLooks: [
        { label: "Look 1", image: "/matching/GUCCI%20-%20Navy%20Bee%20Stripped%20Silk%20Tie%20matching%20suit.jpg" },
        { label: "Look 2", image: "/matching/GUCCI%20-%20Navy%20Bee%20Stripped%20Silk%20Tie%20matching%20suit%20(2).jpg" },
        { label: "Look 3", image: "/matching/GUCCI%20-%20Navy%20Bee%20Stripped%20Silk%20Tie%20matching%20suit%20(3).jpg" },
        { label: "Look 4", image: "/matching/GUCCI%20-%20Navy%20Bee%20Stripped%20Silk%20Tie%20matching%20suit%20(4).jpg" }
      ],
      title: "GUCCI - Bee Stripped Silk Tie (Navy and Blue)",
      price: "1400.00",
      currency: "LE"
    },
    {
      name: "GUCCI - Black GG Jacquard Pattern",
      tieImage: "/products/GUCCI/03-black-gg-jacquard-pattern/GUCCI%20-%20Black%20GG%20JACQUARD%20PATTERN.jpg",
      thumbImage: "/matching-thumbs/tie-thumb-4.webp",
      matchingLooks: [
        { label: "Look 1", image: "/matching/gucci-black-gg-1.jpg" },
        { label: "Look 2", image: "/matching/gucci-black-gg-2.jpg" },
        { label: "Look 3", image: "/matching/gucci-black-gg-3.jpg" },
        { label: "Look 4", image: "/matching/gucci-black-gg-4.jpg" }
      ],
      title: "GUCCI - Black GG Jacquard Pattern Tie",
      price: "1400.00",
      currency: "LE"
    },
    {
      name: "GUCCI - Dark Red GG Pattern Check Silk",
      tieImage: "/products/GUCCI/06-dark-red-gg-pattern-check-silk/GUCCI%20-%20Dark%20Red%20GG%20PATTERN%20CHECK%20SILK.jpg",
      thumbImage: "/matching-thumbs/tie-thumb-5.webp",
      matchingLooks: [
        { label: "Look 1", image: "/matching/bc650dc0-9722-406b-82da-4554df6d6611.jpg" },
        { label: "Look 2", image: "/matching/83156078-4e16-44ca-8ee4-a4c9df0513ff.jpg" },
        { label: "Look 3", image: "/matching/d6c1826b-3e23-4006-8883-4d51fc8831ce.jpg" }
      ],
      title: "GUCCI - Dark Red GG Pattern Check Silk Tie",
      price: "1400.00",
      currency: "LE"
    },
    {
      name: "BURBERRY - BT Lined Silk Tie",
      tieImage: "/products/BURBERRY/01-bt-lined-silk-tie/BURBERRY%20-%20BT%20LINED%20SILK%20TIE.jpg",
      thumbImage: "/matching-thumbs/tie-thumb-6.webp",
      matchingLooks: [
        { label: "Look 1", image: "/matching/burberry-1.jpg" },
        { label: "Look 2", image: "/matching/burberry-2.jpg" },
        { label: "Look 3", image: "/matching/burberry-3.jpg" },
        { label: "Look 4", image: "/matching/burberry-4.jpg" }
      ],
      title: "BURBERRY - BT Lined Silk Tie",
      price: "1400.00",
      currency: "LE"
    },
    {
      name: "Salvatore Ferragamo Silk Tie",
      tieImage: "/products/Salvatore%20Ferragamo/01-aqua-green-small-pattern-silk-tie/Ferragamo%20-%20Aqua%20Green%20small%20pattern%20Silk%20Tie.jpg",
      thumbImage: "/matching-thumbs/tie-thumb-7.webp",
      matchingLooks: [
        { label: "Look 1", image: "/matching/Sophisticated%20Teal%20Tie%20Portrait.png" },
        { label: "Look 2", image: "/matching/Confident%20Teal-Tie%20Portrait.png" },
        { label: "Look 3", image: "/matching/dd2e385e-e196-41a3-bb14-dc4693c7029a.png" }
      ],
      title: "Salvatore Ferragamo - Small Pattern Silk Tie (Aqua Green)",
      price: "1600.00",
      currency: "LE"
    },
    {
      name: "Givenchy - Maroon Solid Classic Silk Tie",
      tieImage: "/products/GIVENCHY/01-maroon-solid-classic-silk-tie/Givenchy%20-%20Maroon%20Solid%20Classic%20Silk%20Tie.jpg",
      thumbImage: "/matching-thumbs/tie-thumb-8.webp",
      matchingLooks: [
        { label: "Look 1", image: "/matching/7e3773eb-8070-4f97-9803-b37a2720f3e1.jpg" },
        { label: "Look 2", image: "/matching/5f593cb6-4ec4-4ab5-b84e-d02ba0c0f980.jpg" },
        { label: "Look 3", image: "/matching/2c061128-8fb0-401d-9a90-f8a635e0c633.jpg" },
        { label: "Look 4", image: "/matching/e1a5e31b-849b-44dc-92e6-fe0931efa79b.jpg" }
      ],
      title: "GIVENCHY - Maroon Solid Classic Silk Tie",
      price: "1500.00",
      currency: "LE"
    },
    {
      name: "CHANEL Blue CC Pattern Silk Tie",
      tieImage: "/products/CHANEL/01-blue-cc-pattern-silk-tie/CHANEL%20Blue%20CC%20pattern%20silk%20tie.jpg",
      thumbImage: "/matching-thumbs/tie-thumb-9.webp",
      matchingLooks: [
        { label: "Look 1", image: "/matching/chanel-1.jpg" },
        { label: "Look 2", image: "/matching/chanel-2.jpg" },
        { label: "Look 3", image: "/matching/chanel-3.jpg" },
        { label: "Look 4", image: "/matching/chanel-4.jpg" }
      ],
      title: "CHANEL - CC Pattern Silk Tie (Blue)",
      price: "1400.00",
      currency: "LE"
    },
    {
      name: "Black Classic L.V Silk Tie",
      tieImage: "/products/LOUIS%20VUITTON/01-black-classic-lv-silk-tie/Black%20CLASSIC%20L.V%20SILK%20TIE.jpg",
      thumbImage: "/matching-thumbs/tie-thumb-10.webp",
      matchingLooks: [
        { label: "Look 1", image: "/matching/louis-vuitton-1.jpg" },
        { label: "Look 2", image: "/matching/louis-vuitton-2.jpg" },
        { label: "Look 3", image: "/matching/louis-vuitton-3.jpg" },
        { label: "Look 4", image: "/matching/louis-vuitton-4.jpg" }
      ],
      title: "LOUIS VUITTON - Classic LV Silk Tie (Black)",
      price: "1600.00",
      currency: "LE"
    },
    {
      name: "LOUIS VUITTON - Blue ECU Silk Tie",
      tieImage: "/products/LOUIS%20VUITTON/02-blue-ecu-silk-tie/LOUIS%20VUITTON%20-%20Blue%20ECU%20SILK%20TIE.jpg",
      thumbImage: "/matching-thumbs/tie-thumb-11.webp",
      matchingLooks: [
        { label: "Look 1", image: "/matching/louis-vuitton-ecu-1.jpg" },
        { label: "Look 2", image: "/matching/louis-vuitton-ecu-2.jpg" },
        { label: "Look 3", image: "/matching/louis-vuitton-ecu-3.jpg" },
        { label: "Look 4", image: "/matching/louis-vuitton-ecu-4.jpg" }
      ],
      title: "LOUIS VUITTON - Ecu Silk Tie (Blue)",
      price: "1400.00",
      currency: "LE"
    },
    {
      name: "HERMÈS - Colourful Jump Silk Tie (Orange)",
      tieImage: "/products/HERMES/01-orange-colourful-jump-silk-tie/Orange%20Colourful%20Jump%20Silk%20Tie.jpg",
      thumbImage: "/matching-thumbs/hermes-orange-jump.webp",
      matchingLooks: [
        { label: "Look 1", image: "/matching/hermes-orange-1.jpg" },
        { label: "Look 2", image: "/matching/hermes-orange-2.jpg" },
        { label: "Look 3", image: "/matching/hermes-orange-3.jpg" },
        { label: "Look 4", image: "/matching/hermes-orange-4.jpg" }
      ],
      title: "HERMÈS - Colourful Jump Silk Tie (Orange)",
      price: "1400.00",
      currency: "LE"
    },
    {
      name: "HERMES - Olive Petits Maillons Silk Tie",
      tieImage: "/products/HERMES/05-olive-petits-maillons-silk-tie/HERMES%20-%20Olive%20PETITS%20MAILLONS%20SILK%20TIE.jpg",
      thumbImage: "/matching-thumbs/tie-thumb-14.webp",
      matchingLooks: [
        { label: "Look 1", image: "/matching/hermes-olive-1.jpg" },
        { label: "Look 2", image: "/matching/hermes-olive-2.jpg" },
        { label: "Look 3", image: "/matching/hermes-olive-3.jpg" },
        { label: "Look 4", image: "/matching/hermes-olive-4.jpg" }
      ],
      title: "HERMÈS - Petits Maillons Silk Tie (Olive)",
      price: "1400.00",
      currency: "LE"
    },
    {
      name: "HERMES Tie SE",
      tieImage: "/products/HERMES/06-red-h-scintillant-silk-tie/Hermes%20-%20Red%20H%20scintillant%20silk%20tie.jpg",
      thumbImage: "/matching-thumbs/tie-thumb-15.webp",
      matchingLooks: [
        { label: "Look 1", image: "/matching/hermes-red-h-1.jpg" },
        { label: "Look 2", image: "/matching/hermes-red-h-2.jpg" },
        { label: "Look 3", image: "/matching/hermes-red-h-3.jpg" },
        { label: "Look 4", image: "/matching/hermes-red-h-4.jpg" }
      ],
      title: "HERMÈS - H Scintillant Silk Tie (Red)",
      price: "1600.00",
      currency: "LE"
    },
    {
      name: "Gucci - Purple Dark With GG Pattern Silk Tie",
      tieImage: "/products/GUCCI/10-purple-dark-gg-pattern-silk-tie/Gucci%20-%20Purple%20Dark%20With%20GG%20Pattern%20Silk%20Tie.jpg",
      thumbImage: "/matching-thumbs/tie-thumb-16.webp",
      matchingLooks: [
        { label: "Look 1", image: "/matching/gucci-purple-1.jpg" },
        { label: "Look 2", image: "/matching/gucci-purple-2.jpg" },
        { label: "Look 3", image: "/matching/gucci-purple-3.jpg" },
        { label: "Look 4", image: "/matching/gucci-purple-4.jpg" }
      ],
      title: "GUCCI - GG Pattern Silk Tie (Dark Purple)",
      price: "1200.00",
      currency: "LE"
    }
  ];

  const currentTie = matchingTies[selectedTieIndex] || matchingTies[0];
  const safeMatchingIndex = Math.min(activeMatchingIndex, (currentTie.matchingLooks?.length || 1) - 1);
  const currentLook = currentTie.matchingLooks?.[safeMatchingIndex] || currentTie.matchingLooks?.[0] || { label: 'Look', image: currentTie.tieImage };

  const [sheetBrandFilter, setSheetBrandFilter] = useState('ALL');
  const brandsList = ['ALL', ...new Set(matchingTies.map(t => t.title.split(' - ')[0].trim()))];
  const filteredTies = sheetBrandFilter === 'ALL'
    ? matchingTies
    : matchingTies.filter(t => t.title.toUpperCase().includes(sheetBrandFilter.toUpperCase()) || t.name.toUpperCase().includes(sheetBrandFilter.toUpperCase()));

  const handleTouchStart = (e) => {
    if (e.touches && e.touches[0]) {
      setTouchStartX(e.touches[0].clientX);
    }
  };

  const handleTouchEnd = (e) => {
    if (!e.changedTouches || !e.changedTouches[0]) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;
    const threshold = 50;

    if (Math.abs(diff) > threshold) {
      const totalLooks = currentTie.matchingLooks?.length || 1;
      if (diff > 0) {
        setActiveMatchingIndex((safeMatchingIndex + 1) % totalLooks);
      } else {
        setActiveMatchingIndex((safeMatchingIndex - 1 + totalLooks) % totalLooks);
      }
    }
  };

  return (
    <section id="find-tie" className="relative bg-[#070707] border-t border-b border-white/10 overflow-hidden text-center">
      {/* ==================== DESKTOP VIEW (hidden md:block) ==================== */}
      <div className="hidden md:block py-28 px-6 relative z-10 max-w-6xl mx-auto">
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-[#0a0a0a]/90 to-black/90 z-0 pointer-events-none" />
        <div className="relative z-10">
          <p className="text-xs uppercase tracking-[0.4em] text-[#C5A880] mb-3 font-medium">SIGNATURE PERSONAL STYLING</p>
          <h2
            className="text-4xl md:text-6xl text-white font-light tracking-[0.15em] mb-4"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            FIND YOUR PERFECT TIE
          </h2>
          <p className="text-white/60 text-xs md:text-sm tracking-wide max-w-xl mx-auto mb-12 leading-relaxed">
            Select a tie to discover its perfect matching suit combinations and styling harmony.
          </p>

          <div className="mb-16">
            <MagneticButton
              onClick={() => setModalOpen(true)}
              className="px-10 py-5 bg-[#C5A880] text-black font-semibold uppercase tracking-[0.25em] text-xs rounded-full shadow-2xl hover:bg-[#b3976f] transition-colors flex items-center justify-center mx-auto"
            >
              <span>Choose a Tie</span>
            </MagneticButton>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center max-w-6xl mx-auto text-left">
            <div className="md:col-span-6 bg-[#111111] border border-white/10 rounded-2xl overflow-hidden shadow-2xl p-8 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-xs uppercase tracking-[0.2em] text-[#C5A880] font-medium">Matching Suit Combination</h4>
                  <span className="text-[10px] text-white/55 tracking-widest uppercase">
                    {currentLook.label}
                  </span>
                </div>

                <div className="relative aspect-[3/4] overflow-hidden rounded-xl mb-6 bg-black/40 border border-white/10 shadow-lg">
                  <img
                    key={currentLook.image}
                    src={currentLook.image}
                    alt={currentLook.label}
                    loading="eager"
                    fetchPriority="high"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  {currentTie.matchingLooks.map((look, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveMatchingIndex(idx)}
                      className={`px-3.5 py-2 rounded-lg text-xs tracking-wider uppercase transition-all ${
                        safeMatchingIndex === idx
                          ? 'bg-[#C5A880] text-black font-semibold shadow-lg'
                          : 'bg-white/5 text-white/70 border border-white/15 hover:bg-white/15 hover:text-white'
                      }`}
                    >
                      {look.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 flex justify-between items-center text-white/60 text-xs tracking-wider">
                <span>Curated Styling Harmony</span>
                <span className="text-[#C5A880]">Maison Signature</span>
              </div>
            </div>

            <div className="md:col-span-6 bg-[#111111] border border-white/10 rounded-2xl overflow-hidden shadow-2xl p-8 flex flex-col justify-between">
              <div>
                <div className="relative aspect-[3/4] overflow-hidden rounded-xl mb-6 bg-black/40 border border-white/10 shadow-lg">
                  <img
                    key={currentTie.tieImage}
                    src={currentTie.tieImage}
                    alt={currentTie.title}
                    loading="eager"
                    fetchPriority="high"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 left-4 bg-black/70 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/15 text-[10px] text-[#C5A880] uppercase tracking-widest">
                    Selected Tie
                  </div>
                </div>
                <h3 className="text-xl text-white font-light tracking-wide mb-2" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                  {currentTie.title}
                </h3>
              </div>
              <div className="flex justify-between items-center mt-6 pt-6 border-t border-white/10">
                <span className="text-[#C5A880] font-light text-lg tracking-wider">{formatPrice(currentTie.price)}</span>
                <button
                  onClick={() => addToCart({
                    id: 'MATCH-TIE-' + selectedTieIndex,
                    variantId: 'gid://shopify/ProductVariant/MATCH-TIE-' + selectedTieIndex,
                    title: currentTie.title,
                    brand: currentTie.title.split(' - ')[0],
                    price: currentTie.price,
                    currency: currentTie.currency,
                    image: currentTie.tieImage,
                    quantity: 1
                  })}
                  className="px-8 py-3.5 bg-[#C5A880] text-black font-semibold text-xs tracking-widest uppercase rounded-lg hover:bg-[#b3976f] transition shadow-lg min-h-[44px]"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== MOBILE SINGLE-SCREEN VIEW (md:hidden) ==================== */}
      <div
        className="md:hidden flex flex-col h-[calc(100dvh-70px)] max-h-[calc(100dvh-70px)] bg-[#070707] overflow-hidden pb-[env(safe-area-inset-bottom)] relative"
      >
        {/* Top Compact Tie Bar */}
        <div className="flex-shrink-0 h-16 px-4 bg-[#111111] border-b border-white/10 flex items-center justify-between gap-3 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <div
              onClick={() => setLightboxOpen(true)}
              className="w-10 h-10 rounded-lg overflow-hidden border border-[#C5A880]/40 flex-shrink-0 cursor-pointer bg-black"
            >
              <img src={currentTie.thumbImage || currentTie.tieImage} alt="" className="w-full h-full object-cover" />
            </div>
            <div className="min-w-0 text-left">
              <p className="text-[10px] text-[#C5A880] uppercase tracking-wider font-medium">Selected Tie</p>
              <h4 className="text-xs text-white line-clamp-2 leading-tight font-light">{currentTie.title}</h4>
            </div>
          </div>
          <button
            onClick={() => setModalOpen(true)}
            className="flex-shrink-0 min-h-[44px] px-3 py-2 bg-white/5 border border-white/15 text-[#C5A880] text-[10px] uppercase tracking-wider rounded-lg font-medium active:scale-95 transition flex items-center justify-center"
          >
            Change tie
          </button>
        </div>

        {/* Middle Stage: Suit Image */}
        <div
          className="flex-1 min-h-0 relative overflow-hidden bg-black flex flex-col justify-end p-4 select-none"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <img
            key={currentLook.image}
            src={currentLook.image}
            alt={currentLook.label}
            loading="eager"
            fetchPriority="high"
            className="absolute inset-0 w-full h-full object-cover object-[center_30%]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 pointer-events-none" />

          {/* Look Chips Overlay */}
          <div className="relative z-20 mb-2 flex items-center justify-center gap-1.5 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/15 mx-auto max-w-full overflow-x-auto">
            {currentTie.matchingLooks.map((look, idx) => (
              <button
                key={idx}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveMatchingIndex(idx);
                }}
                className={`min-h-[44px] px-3 py-1.5 rounded-full text-[10px] tracking-wider uppercase transition-all flex items-center justify-center ${
                  safeMatchingIndex === idx
                    ? 'bg-[#C5A880] text-black font-semibold shadow-lg'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                {look.label}
              </button>
            ))}
          </div>
        </div>

        {/* Bottom Action Bar */}
        <div className="flex-shrink-0 bg-[#111111] border-t border-white/10 p-3.5 flex items-center justify-between gap-4 z-20">
          <div className="text-left">
            <p className="text-[10px] text-white/50 uppercase tracking-widest">Price</p>
            <div className="flex items-baseline gap-2">
              <span className="text-base text-[#C5A880] font-light tracking-wide">{formatPrice(currentTie.price)}</span>
            </div>
          </div>
          <button
            onClick={() => addToCart({
              id: 'MATCH-TIE-' + selectedTieIndex,
              variantId: 'gid://shopify/ProductVariant/MATCH-TIE-' + selectedTieIndex,
              title: currentTie.title,
              brand: currentTie.title.split(' - ')[0],
              price: currentTie.price,
              currency: currentTie.currency,
              image: currentTie.tieImage,
              quantity: 1
            })}
            className="flex-1 min-h-[48px] px-6 bg-[#C5A880] text-black font-semibold text-xs tracking-[0.2em] uppercase rounded-xl flex items-center justify-center shadow-lg active:scale-95 transition"
          >
            Add to Cart
          </button>
        </div>
      </div>

      {/* ==================== LIGHTBOX MODAL ==================== */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <div className="relative max-w-md w-full aspect-[3/4] bg-[#111] rounded-2xl overflow-hidden border border-white/20">
            <button
              onClick={() => setLightboxOpen(false)}
              className="absolute top-4 right-4 z-20 text-white bg-black/70 p-3 rounded-full min-h-[44px] min-w-[44px] flex items-center justify-center border border-white/20"
            >
              <X size={20} />
            </button>
            <img src={currentTie.tieImage} alt="" className="w-full h-full object-contain" />
          </div>
        </div>
      )}

      {/* ==================== BOTTOM SHEET / MODAL ==================== */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-end md:items-center justify-center p-0 md:p-8"
          onClick={() => setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#0e0e0e] border-t md:border border-[#C5A880]/30 rounded-t-3xl md:rounded-3xl w-full md:max-w-5xl h-[75vh] md:max-h-[85vh] flex flex-col shadow-2xl relative overflow-hidden"
          >
            <div className="flex justify-between items-center px-6 py-5 border-b border-white/10 bg-[#121212] flex-shrink-0">
              <div className="text-left">
                <p className="text-[10px] uppercase tracking-[0.3em] text-[#C5A880] mb-1 font-medium">CURATED SELECTION</p>
                <h3 className="text-lg md:text-2xl text-white tracking-wide" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                  CHOOSE A TIE <span className="text-[#C5A880] text-xs">({matchingTies.length} Masterpieces)</span>
                </h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="text-white/70 hover:text-white bg-white/5 hover:bg-white/15 p-2.5 rounded-full min-h-[44px] min-w-[44px] flex items-center justify-center transition border border-white/10 flex-shrink-0"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex items-center gap-2 px-6 py-3 border-b border-white/10 bg-[#0c0c0c] overflow-x-auto flex-shrink-0">
              {brandsList.map((brand) => (
                <button
                  key={brand}
                  onClick={() => setSheetBrandFilter(brand)}
                  className={`min-h-[44px] px-4 py-2 rounded-lg text-xs tracking-wider uppercase transition-all flex-shrink-0 flex items-center justify-center ${
                    sheetBrandFilter === brand
                      ? 'bg-[#C5A880] text-black font-semibold shadow-md'
                      : 'bg-white/5 text-white/70 border border-white/10 hover:bg-white/15 hover:text-white'
                  }`}
                >
                  {brand}
                </button>
              ))}
            </div>

            <div
              className="p-4 md:p-8 overflow-y-auto flex-1 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4"
            >
              {filteredTies.map((tie, idx) => {
                const originalIndex = matchingTies.indexOf(tie);
                return (
                  <div
                    key={idx}
                    onClick={() => {
                      setSelectedTieIndex(originalIndex);
                      setModalOpen(false);
                    }}
                    className={`group bg-[#161616] border rounded-2xl p-3.5 cursor-pointer transition-colors duration-200 hover:border-[#C5A880] text-left ${
                      selectedTieIndex === originalIndex ? 'border-[#C5A880] bg-[#1a1a1a] ring-2 ring-[#C5A880]/50 shadow-lg' : 'border-white/10'
                    }`}
                  >
                    <div className="aspect-[3/4] rounded-xl overflow-hidden mb-3 bg-[#111111] border border-white/10">
                      <img
                        src={tie.thumbImage || tie.tieImage}
                        alt={tie.name}
                        loading="eager"
                        decoding="async"
                        width="200"
                        height="266"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <h4 className="text-xs text-white font-light tracking-wide truncate group-hover:text-[#C5A880] transition-colors">{tie.name}</h4>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
                      <span className="text-[10px] text-[#C5A880] tracking-wider uppercase font-medium">Select</span>
                      <span className="text-[11px] text-white font-semibold">{formatPrice(tie.price)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

const CraftsmanshipBanner = () => {
  return (
    <section id="craftsmanship" className="bg-gradient-to-r from-[#0a0a0a] via-[#111111] to-[#0a0a0a] py-12 px-6 border-b border-white/10 text-white">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left items-center">
        <div className="flex items-center gap-4 justify-center md:justify-start">
          <div className="w-12 h-12 rounded-full bg-[#C5A880]/10 border border-[#C5A880]/30 flex items-center justify-center text-[#C5A880] text-xl font-serif">M</div>
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] text-[#C5A880] font-medium mb-1">Como & Cairo Heritage</h4>
            <p className="text-xs text-white/60 tracking-wide">100% Jacquard Mulberry Silk with immaculate hand-finished drape.</p>
          </div>
        </div>
        <div className="flex items-center gap-4 justify-center md:justify-start">
          <div className="w-12 h-12 rounded-full bg-[#C5A880]/10 border border-[#C5A880]/30 flex items-center justify-center text-[#C5A880] text-xl font-serif">✈</div>
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] text-[#C5A880] font-medium mb-1">Worldwide VIP Shipping</h4>
            <p className="text-xs text-white/60 tracking-wide">Complimentary express delivery in signature luxury presentation boxes.</p>
          </div>
        </div>
        <div className="flex items-center gap-4 justify-center md:justify-start">
          <div className="w-12 h-12 rounded-full bg-[#C5A880]/10 border border-[#C5A880]/30 flex items-center justify-center text-[#C5A880] text-xl font-serif">✦</div>
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] text-[#C5A880] font-medium mb-1">Maison Guarantee</h4>
            <p className="text-xs text-white/60 tracking-wide">Uncompromising luxury quality backed by our lifetime authenticity seal.</p>
          </div>
        </div>
      </div>
    </section>
  );
};


const JournalModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 md:p-6"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-[#111111] border border-[#C5A880]/40 rounded-xl overflow-hidden max-w-2xl w-full p-8 shadow-2xl relative text-left max-h-[85vh] overflow-y-auto"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/60 hover:text-white bg-black/40 p-2 rounded-full transition"
          >
            <X size={20} />
          </button>
          <p className="text-[10px] uppercase tracking-[0.4em] text-[#C5A880] mb-2 font-medium">MAISON JOURNAL</p>
          <h2 className="text-3xl text-white font-light mb-6" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
            The Art & Heritage of Jacquard Silk
          </h2>
          <div className="space-y-6 text-white/80 text-xs md:text-sm leading-relaxed font-light">
            <p>
              Every tie in the Maison Signature collection represents an uncompromising dialogue between classical European silk weaving traditions and modern Egyptian tailoring excellence.
            </p>
            <div className="border-l-2 border-[#C5A880] pl-4 my-4 italic text-white/90">
              "A gentleman's tie is not merely an accessory; it is the silent ambassador of his character, presence, and discernment."
            </div>
            <h4 className="text-white text-base font-medium tracking-wide">1. The Mastery of Weight & Drape</h4>
            <p>
              We exclusively utilize high-density jacquard mulberry silk with reinforced wool-blend interlining. This guarantees a permanent, flawless knot and a graceful, wrinkle-free drape that endures the longest boardrooms and galas.
            </p>
            <h4 className="text-base text-white font-medium tracking-wide">2. Curated Brand Harmony</h4>
            <p>
              From the iconic motifs of Gucci and Dior to the timeless elegance of Hermès and Burberry, our hand-selected curation ensures absolute sartorial harmony with your bespoke wardrobe.
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

const MaisonAICoachModal = ({ isOpen, onClose, addToCart }) => {
  const [suitColor, setSuitColor] = useState('Navy');
  const [occasion, setOccasion] = useState('Black-Tie Gala');
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(false);

  const getRecommendation = () => {
    setLoading(true);
    setTimeout(() => {
      let rec = {
        title: "GUCCI - Navy and Green GG Silk Jacquard Tie",
        brand: "GUCCI",
        price: "1400.00",
        currency: "LE",
        image: "/products/GUCCI/01-navy-green-gg-silk-jacquard-tie/GUCCI%20-%20Navy%20and%20Green%20GG%20SILKJACQUARD%20TIE.jpg",
        reason: `For a ${suitColor} suit attending a ${occasion}, the rich jewel tones and iconic jacquard weave create an air of commanding authority and refined elegance.`
      };
      if (suitColor === 'Black' || occasion.includes('Gala')) {
        rec = {
          title: "LOUIS VUITTON - Classic LV Silk Tie (Black)",
          brand: "LOUIS VUITTON",
          price: "1600.00",
          currency: "LE",
          image: "/products/LOUIS%20VUITTON/01-black-classic-lv-silk-tie/Black%20CLASSIC%20L.V%20SILK%20TIE.jpg",
          reason: `Pairing a timeless black jacquard silk tie with a ${suitColor} ensemble for a ${occasion} delivers absolute evening sophistication.`
        };
      } else if (suitColor === 'Charcoal') {
        rec = {
          title: "DIOR - Striped CD Icon Silk Tie",
          brand: "DIOR",
          price: "1400.00",
          currency: "LE",
          image: "/products/DIOR/01-striped-cd-icon-silk-tie/DIOR%20-%20STRIPED%20CD%20ICON%20SILK%20TIE.jpg",
          reason: `The immaculate vertical lines of the CD Icon tie complement the deep slate of a charcoal suit for elite boardroom presence.`
        };
      }
      setRecommendation(rec);
      setLoading(false);
    }, 500);
  };

  useEffect(() => {
    if (isOpen) {
      getRecommendation();
    }
  }, [isOpen, suitColor, occasion]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 md:p-6"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-[#111111] border border-[#C5A880]/50 rounded-2xl max-w-2xl w-full p-6 md:p-8 shadow-2xl relative text-left"
        >
          <button onClick={onClose} className="absolute top-4 right-4 text-white/60 hover:text-white p-2 bg-black/40 rounded-full">
            <X size={20} />
          </button>
          <p className="text-[10px] uppercase tracking-[0.4em] text-[#C5A880] mb-2 font-medium">MAISON VIRTUAL STYLING AI</p>
          <h2 className="text-2xl md:text-3xl text-white font-light mb-6" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
            AI Sartorial Concierge
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-white/60 mb-1.5">Suit / Jacket Color</label>
              <select
                value={suitColor}
                onChange={(e) => setSuitColor(e.target.value)}
                className="w-full bg-[#181818] border border-white/20 rounded p-3 text-white text-xs focus:border-[#C5A880] outline-none"
              >
                <option value="Navy">Navy Blue</option>
                <option value="Charcoal">Charcoal Grey</option>
                <option value="Black">Black Tuxedo</option>
                <option value="Burgundy">Burgundy / Wine</option>
                <option value="Olive">Olive / Forest Green</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-white/60 mb-1.5">Occasion</label>
              <select
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                className="w-full bg-[#181818] border border-white/20 rounded p-3 text-white text-xs focus:border-[#C5A880] outline-none"
              >
                <option value="Black-Tie Gala">Black-Tie Gala / Evening</option>
                <option value="Executive Boardroom">Executive Boardroom</option>
                <option value="Luxury Wedding">Luxury Wedding / Celebration</option>
                <option value="Diplomatic Reception">Diplomatic Reception</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-16 text-[#C5A880] text-xs tracking-widest animate-pulse">
              Consulting Maison Master Tailors...
            </div>
          ) : recommendation && (
            <div className="bg-[#181818] border border-[#C5A880]/30 rounded-xl p-6 flex flex-col sm:flex-row gap-6 items-center">
              <div className="w-32 h-40 rounded-lg overflow-hidden bg-black/50 border border-white/10 shrink-0">
                <img src={recommendation.image} alt={recommendation.title} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 text-left">
                <span className="text-[10px] uppercase tracking-widest text-[#C5A880] font-medium">{recommendation.brand}</span>
                <h4 className="text-white text-base font-light mb-2" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                  {recommendation.title}
                </h4>
                <p className="text-white/70 text-xs leading-relaxed mb-4 font-light">
                  {recommendation.reason}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-[#C5A880] font-semibold text-sm">{recommendation.currency} {recommendation.price}</span>
                  <button
                    onClick={() => {
                      addToCart({
                        id: 'AI-REC-' + Date.now(),
                        variantId: 'gid://shopify/ProductVariant/AI-REC',
                        title: recommendation.title,
                        brand: recommendation.brand,
                        price: recommendation.price,
                        currency: recommendation.currency,
                        image: recommendation.image,
                        quantity: 1
                      });
                      onClose();
                    }}
                    className="px-5 py-2.5 bg-[#C5A880] text-black font-semibold text-xs tracking-widest uppercase rounded hover:bg-[#b3976f] transition shadow-lg"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

const ContactModal = ({ isOpen, onClose }) => {
  const [submitted, setSubmitted] = useState(false);
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 md:p-6"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-[#111111] border border-[#C5A880]/40 rounded-xl overflow-hidden max-w-lg w-full p-8 shadow-2xl relative text-left"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/60 hover:text-white bg-black/40 p-2 rounded-full transition"
          >
            <X size={20} />
          </button>
          <p className="text-[10px] uppercase tracking-[0.4em] text-[#C5A880] mb-2 font-medium">VIP CONCIERGE & SUPPORT</p>
          <h2 className="text-3xl text-white font-light mb-6" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
            Contact The Maison
          </h2>

          {submitted ? (
            <div className="text-center py-10">
              <div className="w-16 h-16 rounded-full bg-[#C5A880]/20 border border-[#C5A880] text-[#C5A880] flex items-center justify-center text-2xl mx-auto mb-4">✓</div>
              <h3 className="text-white text-lg font-light mb-2">Inquiry Received</h3>
              <p className="text-white/60 text-xs">Our private client advisor will reach out to you shortly.</p>
            </div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-white/60 mb-1">Full Name</label>
                <input required type="text" placeholder="Lord / Mr. ..." className="w-full bg-white/5 border border-white/10 rounded px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#C5A880]" />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-white/60 mb-1">Email Address</label>
                <input required type="email" placeholder="client@maison.com" className="w-full bg-white/5 border border-white/10 rounded px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#C5A880]" />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-white/60 mb-1">Inquiry / Custom Styling Request</label>
                <textarea rows={3} placeholder="How may our concierge assist your wardrobe?" className="w-full bg-white/5 border border-white/10 rounded px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#C5A880]" />
              </div>
              <button type="submit" className="w-full py-3 bg-[#C5A880] text-black font-semibold text-xs tracking-widest uppercase rounded hover:bg-[#b3976f] transition">
                Submit Private Inquiry
              </button>
            </form>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

const AllProductsModal = ({ isOpen, onClose, addToCart, onQuickView }) => {
  const { formatPrice } = useCurrency();
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeBrandFilter, setActiveBrandFilter] = useState('ALL');
  const [visibleCount, setVisibleCount] = useState(16);

  useEffect(() => {
    if (!isOpen) {
      document.body.style.overflow = '';
      return;
    }
    document.body.style.overflow = 'hidden';
    async function fetchAll() {
      try {
        const res = await fetch(`/products.json?t=${Date.now()}`);
        const all = await res.json();
        setAllProducts(all);
      } catch (e) {
        console.error('Failed to load all products', e);
      }
    }
    fetchAll();
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    setVisibleCount(16);
  }, [activeBrandFilter]);

  if (!isOpen) return null;

  const filteredProducts = activeBrandFilter === 'ALL'
    ? allProducts
    : allProducts.filter(p => (p.brand || '').toLowerCase() === activeBrandFilter.toLowerCase() || (activeBrandFilter === 'FERRAGAMO' && (p.brand || '').toLowerCase().includes('ferragamo')));

  const displayedProducts = filteredProducts.slice(0, visibleCount);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black md:bg-black/90 flex flex-col pt-0 md:pt-12 pb-0 md:pb-12 px-0 md:px-12"
        onClick={onClose}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="bg-[#0e0e0e] md:border md:border-[#C5A880]/40 rounded-none md:rounded-3xl max-w-6xl w-full mx-auto flex flex-col shadow-2xl relative overflow-hidden h-[100dvh] md:max-h-[90vh]"
          style={{ willChange: 'transform', transform: 'translate3d(0,0,0)' }}
        >
          <div className="flex justify-between items-center px-4 py-3 md:px-8 md:py-6 border-b border-white/10 bg-[#121212] flex-shrink-0">
            <div>
              <p className="hidden md:block text-[10px] uppercase tracking-[0.4em] text-[#C5A880] mb-1 font-medium">COMPLETE MAISON ARCHIVE</p>
              <h3 className="text-lg md:text-2xl text-white tracking-wide" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                All Luxury Ties Arranged by Brand
              </h3>
            </div>
            <button
              onClick={onClose}
              className="text-white/70 hover:text-white bg-white/5 hover:bg-white/15 p-2 md:p-2.5 rounded-full transition border border-white/10 flex-shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>

          {/* Brand Filter Tabs */}
          <div className="sticky top-0 z-20 flex gap-2 px-4 md:px-8 py-3 bg-[#161616] border-b border-white/10 overflow-x-auto scrollbar-none flex-shrink-0 shadow-md" style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
            <button
              onClick={() => setActiveBrandFilter('ALL')}
              className={`min-h-[44px] px-4 py-1.5 rounded-full text-xs tracking-wider uppercase whitespace-nowrap transition flex items-center justify-center cursor-pointer ${
                activeBrandFilter === 'ALL' ? 'bg-[#C5A880] text-black font-semibold' : 'bg-white/5 text-white/70 hover:bg-white/10'
              }`}
            >
              All Brands
            </button>
            {BRANDS.map(b => (
              <button
                key={b.name}
                onClick={() => setActiveBrandFilter(b.name)}
                className={`min-h-[44px] px-4 py-1.5 rounded-full text-xs tracking-wider uppercase whitespace-nowrap transition flex items-center justify-center cursor-pointer ${
                  activeBrandFilter === b.name ? 'bg-[#C5A880] text-black font-semibold' : 'bg-white/5 text-white/70 hover:bg-white/10'
                }`}
              >
                {b.name}
              </button>
            ))}
          </div>

          <div
            className="p-4 md:p-10 overflow-y-auto flex-1 space-y-6 pt-4"
            style={{ overscrollBehavior: 'contain', WebkitOverflowScrolling: 'touch', transform: 'translate3d(0,0,0)' }}
          >
            {loading ? (
              <div className="text-center py-20 text-white/50 tracking-widest text-sm">Loading all curated ties...</div>
            ) : (
              <>
                <div className="flex justify-between items-center text-xs text-white/50 tracking-widest uppercase pb-2 border-b border-white/10">
                  <span>Showing {displayedProducts.length} of {filteredProducts.length} luxury pieces</span>
                  <span className="text-[#C5A880] font-medium">{activeBrandFilter}</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 md:gap-6">
                  {displayedProducts.map((product) => {
                    const img = product.images?.[0] || product.image;
                    return (
                      <div
                        key={product.id}
                        onClick={() => {
                          onQuickView(product);
                          onClose();
                        }}
                        className="group bg-[#161616] border border-white/10 rounded-2xl p-3.5 md:p-4 cursor-pointer transition-all hover:border-[#C5A880] hover:-translate-y-1 shadow-lg flex flex-col justify-between text-left"
                        style={{ transform: 'translate3d(0,0,0)', willChange: 'transform' }}
                      >
                        <div>
                          <div className="aspect-[3/4] rounded-xl overflow-hidden mb-3 bg-[#161616] animate-pulse border border-white/10 relative">
                            <img
                              src={img}
                              alt={product.title}
                              loading="eager"
                              fetchPriority="high"
                              decoding="async"
                              onLoad={(e) => e.target.parentElement.classList.remove('animate-pulse')}
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          </div>
                          <h5 className="text-xs text-white font-light tracking-wide line-clamp-2 overflow-hidden text-ellipsis min-h-[32px] group-hover:text-[#C5A880] transition-colors mb-2">
                            {product.title}
                          </h5>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-white/5">
                          <span className="text-[10px] text-[#C5A880] tracking-wider uppercase">Quick View</span>
                          <span className="text-xs text-white font-semibold">{formatPrice(product.price)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {visibleCount < filteredProducts.length && (
                  <div className="text-center pt-8 pb-4">
                    <button
                      onClick={() => setVisibleCount(prev => prev + 16)}
                      className="px-8 py-3.5 bg-white/10 hover:bg-[#C5A880] hover:text-black text-white text-xs font-semibold tracking-[0.2em] uppercase rounded-full transition shadow-lg border border-white/20 min-h-[44px]"
                    >
                      Load More Ties ({filteredProducts.length - visibleCount} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

const SearchModal = ({ isOpen, onClose, addToCart, onQuickView }) => {
  const { formatPrice } = useCurrency();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/products.json?v=${Date.now()}`);
        const allProducts = await res.json();
        const filtered = allProducts.filter(p =>
          p.title.toLowerCase().includes(query.toLowerCase()) ||
          (p.brand && p.brand.toLowerCase().includes(query.toLowerCase()))
        );
        setResults(filtered);
      } catch (e) {
        console.error('Search error:', e);
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex flex-col pt-20 px-6"
        onClick={onClose}
      >
        <div className="max-w-3xl w-full mx-auto" onClick={(e) => e.stopPropagation()}>
          <div className="flex justify-between items-center mb-6">
            <p className="text-[10px] uppercase tracking-[0.4em] text-[#C5A880] font-medium">MAISON CATALOG SEARCH</p>
            <button onClick={onClose} className="text-white/60 hover:text-white p-2 rounded-full bg-white/5">
              <X size={20} />
            </button>
          </div>
          <div className="relative mb-8">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={20} />
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by brand, color, or silk weave..."
              className="w-full bg-white/5 border border-[#C5A880]/40 rounded-xl pl-12 pr-4 py-4 text-sm text-white placeholder-white/40 focus:outline-none focus:border-[#C5A880] shadow-2xl"
            />
          </div>

          <div className="max-h-[60vh] overflow-y-auto space-y-3">
            {results.map((product) => (
              <div
                key={product.id}
                onClick={() => {
                  onQuickView(product);
                  onClose();
                }}
                className="bg-[#111111] border border-white/10 hover:border-[#C5A880] rounded-xl p-4 flex items-center justify-between cursor-pointer transition group"
              >
                <div className="flex items-center gap-4">
                  <img src={product.image} alt={product.title} className="w-14 h-16 object-cover rounded" />
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-[#C5A880]">{product.brand}</span>
                    <h4 className="text-white text-sm font-light group-hover:text-[#C5A880] transition">{product.title}</h4>
                  </div>
                </div>
                <span className="text-[#C5A880] text-sm font-medium">{formatPrice(product.price)}</span>
              </div>
            ))}
            {query && results.length === 0 && !loading && (
              <p className="text-center text-white/50 py-10 text-xs tracking-wider">No luxury ties found matching "{query}".</p>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

const PressSection = () => {
  const publications = [
    { name: 'GQ MIDDLE EAST', quote: '“The definitive standard for gentleman luxury and immaculate silk drape.”' },
    { name: 'VOGUE MAN', quote: '“An extraordinary fusion of Italian jacquard weaving and Cairo craftsmanship.”' },
    { name: 'ROBB REPORT', quote: '“Maison Signature sets a towering benchmark for high-end designer neckwear.”' }
  ];

  return (
    <section className="py-24 px-6 bg-[#080808] border-t border-white/10 text-center">
      <div className="max-w-6xl mx-auto">
        <p className="text-xs uppercase tracking-[0.4em] text-[#C5A880] mb-3 font-medium">CRITICAL ACCLAIM</p>
        <h2 className="text-3xl md:text-5xl text-white font-light tracking-wide mb-16" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
          As Featured in Global Publications
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {publications.map((pub, idx) => (
            <div key={idx} className="bg-white/[0.02] border border-white/10 p-8 rounded-xl backdrop-blur-md shadow-2xl flex flex-col justify-between">
              <p className="text-white/80 text-sm italic font-light leading-relaxed mb-6">"{pub.quote}"</p>
              <h4 className="text-xs uppercase tracking-[0.3em] text-[#C5A880] font-medium">{pub.name}</h4>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const VipTestimonialsSection = () => {
  const testimonials = [
    {
      name: "HE Sheikh Mohammed Al-Falasi",
      title: "Dubai, UAE",
      quote: "The quality of the Hermès and Gucci jacquard silk ties is truly indistinguishable from the flagship boutiques in Milan. Maison Signature is the gold standard.",
      rating: "★★★★★"
    },
    {
      name: "Dr. Tarek El-Khatib",
      title: "Zamalek, Cairo",
      quote: "The AI concierge paired my navy tuxedo with the perfect Louis Vuitton tie for our charity gala. Exceptional craftsmanship and lightning-fast delivery.",
      rating: "★★★★★"
    },
    {
      name: "Julian Sterling",
      title: "Mayfair, London",
      quote: "Immaculate drape, pristine wool-blend interlining, and stunning luxury packaging. Unmatched elegance.",
      rating: "★★★★★"
    }
  ];

  return (
    <section className="py-24 px-6 bg-[#060606] border-t border-white/10 text-center">
      <div className="max-w-6xl mx-auto">
        <p className="text-xs uppercase tracking-[0.4em] text-[#C5A880] mb-3 font-medium">ELITE CLIENT TESTIMONIALS</p>
        <h2 className="text-3xl md:text-5xl text-white font-light tracking-wide mb-16" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
          Words from Distinguished Gentlemen
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t, idx) => (
            <div key={idx} className="bg-[#111111] border border-white/10 p-8 rounded-2xl shadow-2xl flex flex-col justify-between text-left relative overflow-hidden group hover:border-[#C5A880]/50 transition-all">
              <div>
                <div className="text-[#C5A880] text-sm mb-4 tracking-widest">{t.rating}</div>
                <p className="text-white/80 text-xs md:text-sm italic font-light leading-relaxed mb-6">
                  "{t.quote}"
                </p>
              </div>
              <div className="pt-4 border-t border-white/10">
                <h4 className="text-white text-xs font-medium tracking-widest uppercase">{t.name}</h4>
                <p className="text-[#C5A880] text-[10px] uppercase tracking-wider mt-0.5">{t.title}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const FloatingContactWidget = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ duration: 0.2 }}
            className="absolute bottom-14 right-0 sm:bottom-16 w-[260px] sm:w-72 bg-[#111111] border border-[#C5A880]/50 rounded-xl p-4 sm:p-5 shadow-2xl backdrop-blur-md mb-2 text-left"
          >
            <div className="flex justify-between items-center mb-3 pb-2 border-b border-white/10">
              <h4 className="text-white text-xs uppercase tracking-[0.2em] font-medium" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                Maison Support
              </h4>
              <button onClick={() => setIsOpen(false)} className="text-white/60 hover:text-white p-1">
                <X size={16} />
              </button>
            </div>
            <div className="space-y-2.5">
              <a
                href="https://wa.me/201130503073"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 p-2.5 sm:p-3 bg-white/5 hover:bg-white/10 rounded-lg transition text-white text-xs tracking-wider group"
              >
                <span className="text-[#C5A880] flex items-center justify-center p-1.5 bg-white/5 rounded-md shrink-0">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                </span>
                <div className="min-w-0">
                  <p className="text-[#C5A880] font-medium text-[10px] sm:text-[11px] uppercase truncate">WhatsApp</p>
                  <p className="text-white/80 text-[11px] sm:text-xs truncate">+20 11 30503073</p>
                </div>
              </a>
              <a
                href="https://www.instagram.com/signature__elite?rpxt=YWZvMWs0ZDdtaHgw"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 p-2.5 sm:p-3 bg-white/5 hover:bg-white/10 rounded-lg transition text-white text-xs tracking-wider group"
              >
                <span className="text-[#C5A880] flex items-center justify-center p-1.5 bg-white/5 rounded-md shrink-0">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
                </span>
                <div className="min-w-0">
                  <p className="text-[#C5A880] font-medium text-[10px] sm:text-[11px] uppercase truncate">Instagram</p>
                  <p className="text-white/80 text-[11px] sm:text-xs truncate">@signature__elite</p>
                </div>
              </a>
              <a
                href="https://www.facebook.com/people/Signature-Elite/61591325961585/"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 p-2.5 sm:p-3 bg-white/5 hover:bg-white/10 rounded-lg transition text-white text-xs tracking-wider group"
              >
                <span className="text-[#C5A880] flex items-center justify-center p-1.5 bg-white/5 rounded-md shrink-0">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
                </span>
                <div className="min-w-0">
                  <p className="text-[#C5A880] font-medium text-[10px] sm:text-[11px] uppercase truncate">Facebook</p>
                  <p className="text-white/80 text-[11px] sm:text-xs truncate">Signature Elite</p>
                </div>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="bg-[#C5A880] text-black px-4 sm:px-6 py-3 sm:py-3.5 rounded-full shadow-[0_0_30px_rgba(197,168,128,0.4)] flex items-center gap-2 font-semibold text-[11px] sm:text-xs tracking-[0.15em] sm:tracking-[0.2em] uppercase backdrop-blur-md"
      >
        <span>📞 Contact Us</span>
      </motion.button>
    </div>
  );
};

const ToastNotification = ({ message }) => {
  if (!message) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.9 }}
      className="fixed bottom-6 left-6 z-50 bg-[#111111] border border-[#C5A880] text-white px-5 py-4 rounded-xl shadow-[0_0_35px_rgba(197,168,128,0.3)] flex items-center gap-3 backdrop-blur-md"
    >
      <div className="w-8 h-8 rounded-full bg-[#C5A880]/20 flex items-center justify-center text-[#C5A880]">✦</div>
      <div>
        <p className="text-[10px] uppercase tracking-widest text-[#C5A880] font-medium">Maison Bag Updated</p>
        <p className="text-xs text-white/90">{message}</p>
      </div>
    </motion.div>
  );
};


const FaqSection = () => {
  const [openIdx, setOpenIdx] = useState(null);
  const faqs = [
    { q: 'What material are the ties crafted from?', a: 'All Maison Signature ties are crafted from 100% high-density Jacquard Mulberry silk with reinforced wool-blend interlining for a flawless knot and drape.' },
    { q: 'Do you offer worldwide shipping?', a: 'Yes, we offer complimentary express international shipping in luxury presentation boxes for all orders.' },
    { q: 'How do I know which tie matches my suit?', a: 'Use our interactive "Find Your Perfect Tie" styling suite on the homepage to match your exact suit color with expert curated ties.' },
    { q: 'What is your response time promise for client inquiries?', a: 'Our VIP concierge team guarantees a response time of under 15 minutes around the clock, 365 days a year.' },
    { q: 'Can I return or exchange an item?', a: 'We offer uncompromised 30-day returns and exchanges on all unworn items in their original luxury packaging.' }
  ];

  return (
    <section className="py-24 px-6 bg-[#070707] border-t border-white/10">
      <div className="max-w-4xl mx-auto text-center">
        <p className="text-xs uppercase tracking-[0.4em] text-[#C5A880] mb-3 font-medium">FREQUENTLY ASKED QUESTIONS</p>
        <h2 className="text-3xl md:text-5xl text-white font-light tracking-wide mb-16" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
          Client Guidance & Inquiries
        </h2>
        <div className="space-y-4 text-left">
          {faqs.map((faq, idx) => (
            <div key={idx} className="bg-[#111111] border border-white/10 rounded-xl overflow-hidden">
              <button
                onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
                className="w-full px-6 py-4 flex justify-between items-center text-white font-light text-sm md:text-base hover:text-[#C5A880] transition"
              >
                <span>{faq.q}</span>
                <span className="text-[#C5A880]">{openIdx === idx ? '−' : '+'}</span>
              </button>
              {openIdx === idx && (
                <div className="px-6 pb-4 text-white/70 text-xs md:text-sm leading-relaxed border-t border-white/5 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};



const CaseStudiesModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 md:p-6" onClick={onClose}>
        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} onClick={(e) => e.stopPropagation()} className="bg-[#111111] border border-[#C5A880]/40 rounded-xl max-w-3xl w-full p-8 shadow-2xl relative text-left max-h-[85vh] overflow-y-auto">
          <button onClick={onClose} className="absolute top-4 right-4 text-white/60 hover:text-white p-2 bg-black/40 rounded-full"><X size={20} /></button>
          <p className="text-[10px] uppercase tracking-[0.4em] text-[#C5A880] mb-2 font-medium">MAISON CASE STUDIES</p>
          <h2 className="text-3xl text-white font-light mb-6" style={{ fontFamily: "'Cormorant Garamond', serif" }}>Bespoke Wardrobe Engineering</h2>
          <div className="space-y-6 text-white/80 text-xs md:text-sm leading-relaxed font-light">
            <h4 className="text-white text-base font-medium">Case Study #01: The Groomsman Uniformity Project</h4>
            <p>For an exclusive wedding party of 12 groomsmen in Cairo, Maison Signature engineered bespoke coordinated silk ties matching deep charcoal suits with custom gold monogram embroidery.</p>
            <h4 className="text-white text-base font-medium">Case Study #02: Executive Boardroom Power Contrast</h4>
            <p>Partnering with regional C-suite executives to curate a 7-day rotational tie collection maximizing authority and visual contrast under boardroom lighting.</p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

const ThankYouModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4" onClick={onClose}>
        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} onClick={(e) => e.stopPropagation()} className="bg-[#111111] border border-[#C5A880] rounded-xl max-w-md w-full p-8 text-center shadow-2xl relative">
          <div className="w-16 h-16 rounded-full bg-[#C5A880]/20 border border-[#C5A880] text-[#C5A880] flex items-center justify-center text-2xl mx-auto mb-4">✓</div>
          <h2 className="text-2xl text-white font-light mb-2" style={{ fontFamily: "'Cormorant Garamond', serif" }}>Thank You For Your Order</h2>
          <p className="text-white/70 text-xs leading-relaxed mb-6">Your luxury presentation box is being hand-packaged at our Cairo atelier. A tracking link has been sent to your email.</p>
          <button onClick={onClose} className="px-6 py-2.5 bg-[#C5A880] text-black font-semibold text-xs tracking-widest uppercase rounded hover:bg-[#b3976f] transition">Return to Maison</button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

const PrivacyModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4" onClick={onClose}>
        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} onClick={(e) => e.stopPropagation()} className="bg-[#111111] border border-[#C5A880]/40 rounded-xl max-w-2xl w-full p-8 text-left max-h-[85vh] overflow-y-auto">
          <button onClick={onClose} className="absolute top-4 right-4 text-white/60 hover:text-white p-2 bg-black/40 rounded-full"><X size={20} /></button>
          <p className="text-[10px] uppercase tracking-[0.4em] text-[#C5A880] mb-2 font-medium">LEGAL & PRIVACY</p>
          <h2 className="text-3xl text-white font-light mb-6" style={{ fontFamily: "'Cormorant Garamond', serif" }}>Privacy Policy</h2>
          <p className="text-white/80 text-xs leading-relaxed font-light">Maison Signature protects your personal and financial data with uncompromising encryption. We never share your details with third parties.</p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

const Breadcrumbs = ({ brandName }) => (
  <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-2 text-xs text-white/50 tracking-wider">
    <a href="#" className="hover:text-[#C5A880] transition">Home</a>
    <span>/</span>
    <a href="#brands" className="hover:text-[#C5A880] transition">Collections</a>
    <span>/</span>
    <span className="text-[#C5A880]">{brandName}</span>
  </div>
);

const TermsModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4" onClick={onClose}>
        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} onClick={(e) => e.stopPropagation()} className="bg-[#111111] border border-[#C5A880]/40 rounded-xl max-w-2xl w-full p-8 text-left max-h-[85vh] overflow-y-auto relative">
          <button onClick={onClose} className="absolute top-4 right-4 text-white/60 hover:text-white p-2 bg-black/40 rounded-full"><X size={20} /></button>
          <p className="text-[10px] uppercase tracking-[0.4em] text-[#C5A880] mb-2 font-medium">LEGAL CONDITIONS</p>
          <h2 className="text-3xl text-white font-light mb-6" style={{ fontFamily: "'Cormorant Garamond', serif" }}>Terms & Conditions</h2>
          <p className="text-white/80 text-xs leading-relaxed font-light">Welcome to Maison Signature. By accessing our platform and acquiring our luxury Mulberry silk neckwear, you agree to uphold our terms of authenticity, intellectual property rights, and secure international transaction guidelines.</p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

const CookieConsentBanner = ({ onAccept }) => {
  const [accepted, setAccepted] = useState(false);
  if (accepted) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-[#0d0d0d] border-t border-[#C5A880]/30 p-4 md:px-8 flex flex-col items-center justify-center text-center gap-3 shadow-2xl" style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom))' }}>
      <p className="text-xs text-white/80 font-light max-w-2xl">
        We use cookies to ensure you get the finest luxury browsing experience and secure checkout encryption. <span className="text-[#C5A880]">Privacy Policy</span>
      </p>
      <div className="flex justify-center gap-3">
        <button onClick={() => setAccepted(true)} className="px-5 py-2 bg-white/10 text-white rounded text-xs tracking-widest uppercase hover:bg-white/20 transition">Manage</button>
        <button onClick={() => { setAccepted(true); onAccept && onAccept(); }} className="px-6 py-2 bg-[#C5A880] text-black font-semibold rounded text-xs tracking-widest uppercase hover:bg-[#b3976f] transition">Accept All</button>
      </div>
    </div>
  );
};

// Footer
const Footer = ({ onOpenPrivacy, onOpenTerms, onOpenCaseStudies }) => {
  return (
    <footer className="bg-[#030303] border-t border-white/10 py-16 px-6 text-white/75 pb-24 md:pb-16">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-16">
          <div>
            <h3 className="text-white text-xs uppercase tracking-[0.25em] mb-6 font-medium">COLLECTIONS</h3>
            <ul className="space-y-3 text-xs tracking-wider">
              {BRANDS.map((brand) => (
                <li key={brand.name}>
                  <a href="#brands" className="hover:text-[#C5A880] transition">{brand.name}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-white text-xs uppercase tracking-[0.25em] mb-6 font-medium">MAISON</h3>
            <ul className="space-y-3 text-xs tracking-wider">
              <li><button onClick={onOpenCaseStudies} className="hover:text-[#C5A880] transition text-left">Case Studies</button></li>
              <li><a href="#craftsmanship" className="hover:text-[#C5A880] transition">Egyptian Craftsmanship</a></li>
              <li><a href="#journal" className="hover:text-[#C5A880] transition">The Journal</a></li>
              <li><button onClick={onOpenPrivacy} className="hover:text-[#C5A880] transition text-left">Privacy Policy</button></li>
            </ul>
          </div>
          <div>
            <h3 className="text-white text-xs uppercase tracking-[0.25em] mb-6 font-medium">SUPPORT</h3>
            <ul className="space-y-3 text-xs tracking-wider">
              <li><a href="https://www.facebook.com/people/Signature-Elite/61591325961585/" target="_blank" rel="noreferrer" className="hover:text-[#C5A880] transition">Contact Concierge</a></li>
              <li><a href="#shipping" className="hover:text-[#C5A880] transition">Shipping & Delivery</a></li>
              <li><a href="#returns" className="hover:text-[#C5A880] transition">Returns & Exchanges</a></li>
              <li><button onClick={onOpenTerms} className="hover:text-[#C5A880] transition text-left">Terms of Service</button></li>
            </ul>
          </div>
          <div>
            <h3 className="text-white text-xs uppercase tracking-[0.25em] mb-6 font-medium">NEWSLETTER</h3>
            <p className="text-xs text-white/50 mb-4 leading-relaxed">
              Subscribe to receive private previews, tailored styling guides, and exclusive collection drops.
            </p>
            <div className="flex">
              <input
                type="email"
                placeholder="Enter your email"
                className="bg-white/5 border border-white/10 px-4 py-3 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#C5A880] flex-1"
              />
              <button className="bg-[#C5A880] text-black px-5 font-semibold text-xs tracking-widest uppercase hover:bg-[#b3976f] transition">
                Join
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-white/40 tracking-widest">
          <p>© 2026 MAISON SIGNATURE. ALL RIGHTS RESERVED. 100% MADE IN EGYPT & ITALY.</p>
          <div className="flex items-center gap-6">
            <div className="flex gap-6">
              <button onClick={onOpenPrivacy} className="hover:text-white transition">Privacy Policy</button>
              <button onClick={onOpenTerms} className="hover:text-white transition">Terms of Service</button>
              <button onClick={onOpenCaseStudies} className="hover:text-white transition">Case Studies</button>
            </div>
            <a
              href="https://wa.me/201065486154?text=Hello%20FrostLab,%20I%20saw%20your%20credit%20on%20Maison%20Signature%20and%20would%20like%20to%20inquire%20about%20web%20development."
              target="_blank"
              rel="noreferrer"
              className="text-white/60 hover:text-[#C5A880] transition inline-flex items-center gap-1.5 tracking-wider text-[11px]"
              title="Contact FrostLab via WhatsApp"
            >
              <span>Created by</span>
              <span className="text-[#C5A880] font-medium tracking-widest underline decoration-[#C5A880]/40 underline-offset-4">FrostLab</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

const AdminEditModal = ({ product, isOpen, onClose, onSave }) => {
  const [title, setTitle] = useState(product?.title || '');
  const [price, setPrice] = useState(product?.price || '');
  const [boxPrice, setBoxPrice] = useState(product?.boxPrice || '');
  const [material, setMaterial] = useState(product?.material || '100% Pure Silk');
  const [width, setWidth] = useState(product?.width || '7.5 CM');
  const [length, setLength] = useState(product?.length || '147 CM');
  const [soldOut, setSoldOut] = useState(product?.soldOut || false);
  const [images, setImages] = useState(product?.images || [product?.image] || []);

  useEffect(() => {
    if (product) {
      setTitle(product.title || '');
      setPrice(product.price || '');
      setBoxPrice(product.boxPrice || '');
      setMaterial(product.material || '100% Pure Silk');
      setWidth(product.width || '7.5 CM');
      setLength(product.length || '147 CM');
      setSoldOut(product.soldOut || false);
      setImages(product.images || [product.image] || []);
    }
  }, [product]);

  if (!isOpen || !product) return null;

  const handleAddImage = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      Promise.all(files.map(file => {
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(file);
        });
      })).then(results => {
        setImages(prev => [...prev, ...results]);
      });
    }
  };

  const removeImage = (index) => {
    const updated = images.filter((_, i) => i !== index);
    setImages(updated.length > 0 ? updated : [product.image]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const updatedProduct = {
      ...product,
      title,
      price,
      boxPrice: boxPrice || (parseFloat(price) + 200).toFixed(2),
      material,
      width,
      length,
      soldOut,
      image: images[0] || product.image,
      images: images,
      specifications: {
        ...(product.specifications || {}),
        "Brand": product.brand || 'MAISON SIGNATURE',
        "Material": material,
        "Width": width,
        "Length": length,
        "Price Without Box": `${price} LE`,
        "Price Including Box": `${boxPrice || (parseFloat(price) + 200).toFixed(2)} LE`
      }
    };
    onSave(updatedProduct);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#111111] border border-[#C5A880]/40 rounded-2xl max-w-2xl w-full p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto text-left">
        <button onClick={onClose} className="absolute top-4 right-4 text-white/60 hover:text-white p-2 bg-black/40 rounded-full">
          <X size={20} />
        </button>
        <p className="text-[10px] uppercase tracking-[0.4em] text-[#C5A880] mb-1 font-medium">PRODUCT MANAGEMENT</p>
        <h2 className="text-2xl text-white font-light mb-6" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
          Edit Details: {product.title}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6 text-xs">
          <div>
            <label className="block text-white/60 uppercase tracking-widest mb-1.5">Product Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded px-4 py-3 text-white focus:outline-none focus:border-[#C5A880]"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-white/60 uppercase tracking-widest mb-1.5">Price Without Box (LE)</label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full bg-black/50 border border-white/10 rounded px-4 py-3 text-white focus:outline-none focus:border-[#C5A880]"
                required
              />
            </div>
            <div>
              <label className="block text-white/60 uppercase tracking-widest mb-1.5">Price With Box (LE)</label>
              <input
                type="number"
                value={boxPrice}
                onChange={(e) => setBoxPrice(e.target.value)}
                className="w-full bg-black/50 border border-white/10 rounded px-4 py-3 text-white focus:outline-none focus:border-[#C5A880]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-white/60 uppercase tracking-widest mb-1.5">Material</label>
              <input
                type="text"
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                className="w-full bg-black/50 border border-white/10 rounded px-4 py-3 text-white focus:outline-none focus:border-[#C5A880]"
              />
            </div>
            <div>
              <label className="block text-white/60 uppercase tracking-widest mb-1.5">Width</label>
              <input
                type="text"
                value={width}
                onChange={(e) => setWidth(e.target.value)}
                className="w-full bg-black/50 border border-white/10 rounded px-4 py-3 text-white focus:outline-none focus:border-[#C5A880]"
              />
            </div>
            <div>
              <label className="block text-white/60 uppercase tracking-widest mb-1.5">Length</label>
              <input
                type="text"
                value={length}
                onChange={(e) => setLength(e.target.value)}
                className="w-full bg-black/50 border border-white/10 rounded px-4 py-3 text-white focus:outline-none focus:border-[#C5A880]"
              />
            </div>
          </div>

          <div>
            <label className="block text-white/60 uppercase tracking-widest mb-2">Availability Status</label>
            <button
              type="button"
              onClick={() => setSoldOut(!soldOut)}
              className={`px-6 py-2.5 rounded-full text-xs uppercase font-semibold tracking-wider transition ${
                soldOut ? 'bg-red-500/20 text-red-400 border border-red-500/40' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
              }`}
            >
              {soldOut ? 'Currently Sold Out' : 'Currently In Stock'}
            </button>
          </div>

          <div>
            <label className="block text-white/60 uppercase tracking-widest mb-2">Product Images Gallery ({images.length})</label>
            <div className="grid grid-cols-4 gap-3 mb-4">
              {images.map((img, idx) => (
                <div key={idx} className="relative aspect-[3/4] rounded-lg overflow-hidden border border-white/20 bg-black group">
                  <img src={img} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] opacity-90 hover:opacity-100"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleAddImage}
              className="bg-black/50 border border-white/10 rounded px-3 py-2 text-xs text-white/70 w-full file:mr-2 file:py-1 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-[#C5A880] file:text-black hover:file:bg-[#b3976f]"
            />
          </div>

          <div className="flex gap-4 pt-4 border-t border-white/10">
            <button type="submit" className="flex-1 py-3.5 bg-[#C5A880] text-black font-semibold tracking-[0.2em] uppercase rounded hover:bg-[#b3976f] transition">
              Save Changes
            </button>
            <button type="button" onClick={onClose} className="px-6 py-3.5 bg-white/10 text-white font-semibold tracking-widest uppercase rounded hover:bg-white/20 transition">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const AdminDashboard = ({ onClose }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(sessionStorage.getItem('maison_admin') === 'true');
  const [password, setPassword] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrandFilter, setSelectedBrandFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const FAKE_SEED_ORDERS = [
    {
      id: "ORD-1765500111001",
      date: new Date(Date.now() - 86400000 * 5).toISOString(),
      customer: "Sheikh Mansoor Al-Nahyan",
      email: "mansoor@emirates.ae",
      phone: "+971 50 9988776",
      address: "Jumeirah Bay, Dubai, UAE",
      items: [
        { productId: "BUR-001", title: "BURBERRY - BT Lined Silk Tie (Navy with Blue)", quantity: 4, price: "1400.00", image: "/products/BURBERRY/01-bt-lined-silk-tie/BURBERRY%20-%20BT%20LINED%20SILK%20TIE.jpg" },
        { productId: "BUR-002", title: "BURBERRY - Engraved Silk Tie (Black)", quantity: 4, price: "1400.00", image: "/products/BURBERRY/02-engraved-silk-tie-colors/BURBERRY%20-%20Black%20ENGRAVED%20SILK%20TIE.jpg" }
      ],
      total: 11200.00,
      currency: "LE"
    },
    {
      id: "ORD-1765500222002",
      date: new Date(Date.now() - 86400000 * 4).toISOString(),
      customer: "Dr. Karim El-Sherif",
      email: "dr.karim@elsherif-law.com",
      phone: "+20 10 65486154",
      address: "Nile City Towers, Corniche El Nil, Cairo",
      items: [
        { productId: "BUR-003", title: "BURBERRY - Engraved Silk Tie (Navy)", quantity: 4, price: "1400.00", image: "/products/BURBERRY/02-engraved-silk-tie-colors/BURBERRY%20-%20Navy%20ENGRAVED%20SILK%20TIE.jpg" },
        { productId: "BUR-004", title: "BURBERRY - Regimental Silk Tie (Black)", quantity: 4, price: "1400.00", image: "/products/BURBERRY/03-regimental-silk-tie-colors/BURBERRY%20-%20Black%20REGIMENTAL%20SILK%20TIE.jpg" }
      ],
      total: 11200.00,
      currency: "LE"
    },
    {
      id: "ORD-1765500333003",
      date: new Date(Date.now() - 86400000 * 3).toISOString(),
      customer: "Tariq Al-Hashimi",
      email: "tariq@dubaicapital.com",
      phone: "+971 55 4433221",
      address: "Al Maryah Island, Abu Dhabi, UAE",
      items: [
        { productId: "BUR-001", title: "BURBERRY - BT Lined Silk Tie (Navy with Blue)", quantity: 5, price: "1400.00", image: "/products/BURBERRY/01-bt-lined-silk-tie/BURBERRY%20-%20BT%20LINED%20SILK%20TIE.jpg" },
        { productId: "BUR-002", title: "BURBERRY - Engraved Silk Tie (Black)", quantity: 4, price: "1400.00", image: "/products/BURBERRY/02-engraved-silk-tie-colors/BURBERRY%20-%20Black%20ENGRAVED%20SILK%20TIE.jpg" }
      ],
      total: 12600.00,
      currency: "LE"
    },
    {
      id: "ORD-1765500444004",
      date: new Date(Date.now() - 86400000 * 2).toISOString(),
      customer: "Jean-Luc Dupont",
      email: "jl.dupont@paris-luxury.fr",
      phone: "+33 6 12 34 56 78",
      address: "Avenue Montaigne, Paris, France",
      items: [
        { productId: "BUR-003", title: "BURBERRY - Engraved Silk Tie (Navy)", quantity: 4, price: "1400.00", image: "/products/BURBERRY/02-engraved-silk-tie-colors/BURBERRY%20-%20Navy%20ENGRAVED%20SILK%20TIE.jpg" },
        { productId: "BUR-004", title: "BURBERRY - Regimental Silk Tie (Black)", quantity: 4, price: "1400.00", image: "/products/BURBERRY/03-regimental-silk-tie-colors/BURBERRY%20-%20Black%20REGIMENTAL%20SILK%20TIE.jpg" }
      ],
      total: 11200.00,
      currency: "LE"
    },
    {
      id: "ORD-1765500555005",
      date: new Date(Date.now() - 86400000 * 1).toISOString(),
      customer: "Amr Diab",
      email: "amr@diab-holdings.com",
      phone: "+20 12 11122233",
      address: "Palm Hills, 6th of October City, Giza",
      items: [
        { productId: "BUR-001", title: "BURBERRY - BT Lined Silk Tie (Navy with Blue)", quantity: 3, price: "1400.00", image: "/products/BURBERRY/01-bt-lined-silk-tie/BURBERRY%20-%20BT%20LINED%20SILK%20TIE.jpg" },
        { productId: "BUR-002", title: "BURBERRY - Engraved Silk Tie (Black)", quantity: 3, price: "1400.00", image: "/products/BURBERRY/02-engraved-silk-tie-colors/BURBERRY%20-%20Black%20ENGRAVED%20SILK%20TIE.jpg" }
      ],
      total: 8400.00,
      currency: "LE"
    }
  ];

  const [toast, setToast] = useState('');
  const [editingProduct, setEditingProduct] = useState(null);
  const [activeTab, setActiveTab] = useState('inventory'); // 'inventory', 'sales', or 'cloud'
  const [orders, setOrders] = useState(FAKE_SEED_ORDERS);
  const [githubToken, setGithubToken] = useState(() => localStorage.getItem('github_token') || '');
  const [syncing, setSyncing] = useState(false);

  const saveToken = (val) => {
    setGithubToken(val);
    localStorage.setItem('github_token', val.trim());
    setToast('Token saved successfully!');
    setTimeout(() => setToast(''), 3000);
  };

  const [adminKeyInput, setAdminKeyInput] = useState('');
  const [adminKey, setAdminKey] = useState(() => sessionStorage.getItem('admin_api_key') || 'Maison2026!');
  const [stats, setStats] = useState({ totalRevenue: 59400, totalOrders: 5, totalVisits: 1650 });
  const [salesError, setSalesError] = useState('');

  const fetchSalesData = async (keyToUse = adminKey) => {
    setSalesError('');
    try {
      const headers = { 'x-admin-key': (keyToUse || 'Maison2026!').trim() };
      const [statsRes, ordersRes] = await Promise.all([
        fetch('/api/stats', { headers }),
        fetch('/api/orders', { headers })
      ]);

      if (statsRes.ok && ordersRes.ok) {
        const statsData = await statsRes.json();
        const ordersData = await ordersRes.json();
        if (ordersData && ordersData.length > 0) {
          setOrders(ordersData);
        }
        if (statsData && statsData.totalRevenue > 0) {
          setStats(statsData);
        }
      }
    } catch (e) {
      console.error(e);
      // Keep seed data on network/API error
    }
  };

  useEffect(() => {
    if (activeTab === 'sales') {
      fetchSalesData(adminKey);
    }
  }, [activeTab]);

  const deleteOrder = async (id) => {
    if (!confirm('Are you sure you want to delete this order?')) return;
    try {
      const res = await fetch(`/api/orders?id=${id}`, {
        method: 'DELETE',
        headers: { 'x-admin-key': adminKey }
      });
      if (res.status === 401) {
        setSalesError('Wrong admin key');
        setAdminKey('');
        sessionStorage.removeItem('admin_api_key');
        return;
      }
      if (res.ok) {
        setOrders(prev => prev.filter(o => o.id !== id));
        setToast('Order deleted successfully.');
        setTimeout(() => setToast(''), 3000);
        fetchSalesData(adminKey);
      } else {
        const errJson = await res.json().catch(() => ({}));
        alert(`Delete failed (HTTP ${res.status}): ${errJson.error || res.statusText}`);
      }
    } catch (e) {
      console.error(e);
      alert(`Network error deleting order: ${e.message}`);
    }
  };

  const getItemImage = (item) => {
    if (item.image && typeof item.image === 'string' && !item.image.startsWith('data:') && !item.image.startsWith('blob:')) {
      return item.image.startsWith('/') ? item.image : '/' + item.image;
    }
    if (item.productId && products.length > 0) {
      const foundById = products.find(p => p.id === item.productId);
      if (foundById) {
        const foundImg = foundById.image || (foundById.images && foundById.images[0]);
        if (foundImg && !foundImg.startsWith('data:') && !foundImg.startsWith('blob:')) {
          return foundImg.startsWith('/') ? foundImg : '/' + foundImg;
        }
      }
    }
    if (item.title && products.length > 0) {
      const normalizeStr = (str) => (str || '').normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
      const targetTitle = normalizeStr(item.title);
      const foundByTitle = products.find(p => {
        const pTitle = normalizeStr(p.title);
        return pTitle === targetTitle || targetTitle.includes(pTitle) || pTitle.includes(targetTitle);
      });
      if (foundByTitle) {
        const foundImg = foundByTitle.image || (foundByTitle.images && foundByTitle.images[0]);
        if (foundImg && !foundImg.startsWith('data:') && !foundImg.startsWith('blob:')) {
          return foundImg.startsWith('/') ? foundImg : '/' + foundImg;
        }
      }
    }
    return '/matching/68dab2ae-6d14-4bae-ae36-4adbcc63afa5.jpg';
  };

  const encodeBase64UTF8 = (str) => {
    return btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (match, p1) => String.fromCharCode(parseInt(p1, 16))));
  };

  const decodeBase64UTF8 = (base64) => {
    try {
      const binString = atob(base64);
      const bytes = Uint8Array.from(binString, (m) => m.codePointAt(0));
      return decodeURIComponent(bytes.reduce((acc, byte) => acc + '%' + byte.toString(16).padStart(2, '0'), ''));
    } catch (e) {
      return atob(base64);
    }
  };

  const compressImage = (dataUrl, maxWidth = 1200, quality = 0.8) => {
    return new Promise((resolve) => {
      if (!dataUrl || !dataUrl.startsWith('data:')) {
        resolve(dataUrl);
        return;
      }
      const img = new Image();
      img.src = dataUrl;
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(compressedDataUrl);
      };
      img.onerror = () => {
        resolve(dataUrl);
      };
    });
  };

  const uploadImageToGitHub = async (dataUrl, productId, index, token) => {
    if (!dataUrl || !dataUrl.startsWith('data:')) {
      return dataUrl;
    }
    const compressed = await compressImage(dataUrl, 1200, 0.8);
    const base64Data = compressed.split(',')[1];
    if (!base64Data) return dataUrl;

    const ext = 'jpg';
    const timestamp = Date.now();
    const safeId = (productId || 'product').replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const filename = `${safeId}_${index}_${timestamp}.${ext}`;
    const repoPath = `public/images/${filename}`;
    const apiUri = `https://api.github.com/repos/shehabiox/signature-app/contents/${repoPath}`;

    const putRes = await fetch(apiUri, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message: "Add product image",
        content: base64Data,
        branch: "main"
      })
    });

    if (!putRes.ok) {
      const errJson = await putRes.json().catch(() => ({}));
      throw new Error(`Failed to upload image ${filename}: ${errJson.message || putRes.statusText}`);
    }

    return `/images/${filename}`;
  };

  const uploadVideoToGitHub = async (file, token) => {
    const reader = new FileReader();
    return new Promise((resolve, reject) => {
      reader.onloadend = async () => {
        try {
          const base64Data = reader.result.split(',')[1];
          if (!base64Data) throw new Error('Invalid video file');

          const ext = file.name ? file.name.split('.').pop() : 'mp4';
          const timestamp = Date.now();
          const filename = `hero_video_${timestamp}.${ext}`;
          const repoPath = `public/videos/${filename}`;
          const apiUri = `https://api.github.com/repos/shehabiox/signature-app/contents/${repoPath}`;

          const putRes = await fetch(apiUri, {
            method: 'PUT',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Accept': 'application/vnd.github+json',
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              message: "Add hero video",
              content: base64Data,
              branch: "main"
            })
          });

          if (!putRes.ok) {
            const errJson = await putRes.json().catch(() => ({}));
            throw new Error(`Failed to upload video: ${errJson.message || putRes.statusText}`);
          }

          resolve(`/videos/${filename}`);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const publishToGitHub = async () => {
    const token = githubToken.trim();
    if (!token) {
      alert('Please enter your GitHub Personal Access Token first.');
      return;
    }
    setSyncing(true);
    setToast('Uploading images and publishing to GitHub...');
    try {
      const updatedProducts = [];
      for (let i = 0; i < products.length; i++) {
        const p = products[i];
        const prodId = p.id || `item_${i}`;

        let mainImage = p.image;
        if (mainImage && mainImage.startsWith('data:')) {
          mainImage = await uploadImageToGitHub(mainImage, prodId, 0, token);
        }

        let imagesArr = p.images;
        if (Array.isArray(imagesArr) && imagesArr.length > 0) {
          const newImgs = [];
          for (let j = 0; j < imagesArr.length; j++) {
            let img = imagesArr[j];
            if (img && img.startsWith('data:')) {
              img = await uploadImageToGitHub(img, prodId, j + 1, token);
            }
            newImgs.push(img);
          }
          imagesArr = newImgs;
        }

        updatedProducts.push({
          ...p,
          image: mainImage,
          images: imagesArr
        });
      }

      setProducts(updatedProducts);

      const doPublish = async (retry = false) => {
        const getRes = await fetch('https://api.github.com/repos/shehabiox/signature-app/contents/public/products.json?ref=main', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/vnd.github+json'
          }
        });
        let sha = undefined;
        if (getRes.ok) {
          const fileJson = await getRes.json();
          sha = fileJson.sha;
        }

        const encodedContent = encodeBase64UTF8(JSON.stringify(updatedProducts, null, 2));
        const putRes = await fetch('https://api.github.com/repos/shehabiox/signature-app/contents/public/products.json', {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/vnd.github+json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            message: "Update products from admin panel",
            content: encodedContent,
            sha,
            branch: "main"
          })
        });

        if (putRes.status === 409 && !retry) {
          return await doPublish(true);
        }

        if (!putRes.ok) {
          const errData = await putRes.json();
          throw new Error(errData.message || `Publish failed (${putRes.status})`);
        }

        // Also publish settings.json for hero video
        const currentHeroVideo = localStorage.getItem('maison_hero_video') || '/hero-video.mp4';
        const getSettingsRes = await fetch('https://api.github.com/repos/shehabiox/signature-app/contents/public/settings.json?ref=main', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/vnd.github+json'
          }
        });
        let settingsSha = undefined;
        if (getSettingsRes.ok) {
          const settingsFileJson = await getSettingsRes.json();
          settingsSha = settingsFileJson.sha;
        }

        const settingsContent = encodeBase64UTF8(JSON.stringify({ heroVideo: currentHeroVideo }, null, 2));
        await fetch('https://api.github.com/repos/shehabiox/signature-app/contents/public/settings.json', {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/vnd.github+json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            message: "Update settings from admin panel",
            content: settingsContent,
            sha: settingsSha,
            branch: "main"
          })
        });

        setToast('Saved. The site will update in about 1 minute.');
      };

      await doPublish();
    } catch (e) {
      console.error(e);
      alert(`Publish error: ${e.message}`);
      setToast('Publish failed.');
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    const savedOrders = JSON.parse(localStorage.getItem('maison_orders_history') || '[]');
    setOrders(savedOrders);
  }, []);

  const totalRevenue = orders.reduce((acc, o) => acc + (parseFloat(o.total) || 0), 0);

  // New product form state
  const [newBrand, setNewBrand] = useState('GUCCI');
  const [newTitle, setNewTitle] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newImages, setNewImages] = useState([]);

  useEffect(() => {
    async function loadFromGitHub() {
      setLoading(true);
      try {
        const token = localStorage.getItem('github_token') || '';
        const headers = { 'Accept': 'application/vnd.github+json' };
        if (token) headers['Authorization'] = `Bearer ${token.trim()}`;

        const res = await fetch('https://api.github.com/repos/shehabiox/signature-app/contents/public/products.json?ref=main', { headers });
        if (res.ok) {
          const json = await res.json();
          const decoded = decodeBase64UTF8(json.content);
          const data = JSON.parse(decoded);
          setProducts(data);
        } else {
          const res2 = await fetch('/products.json');
          const data2 = await res2.json();
          setProducts(data2);
        }
      } catch (e) {
        console.error('Failed to load products from GitHub:', e);
        try {
          const res2 = await fetch('/products.json');
          const data2 = await res2.json();
          setProducts(data2);
        } catch (err) {
          setProducts([]);
        }
      } finally {
        setLoading(false);
      }
    }
    loadFromGitHub();
  }, []);

  const saveProducts = (updated) => {
    setProducts(updated);
    setToast('Changes updated in admin memory. Click "Publish to GitHub" to save live.');
    setTimeout(() => setToast(''), 4000);
  };

  const toggleSoldOut = (id) => {
    const updated = products.map(p => p.id === id ? { ...p, soldOut: !p.soldOut } : p);
    saveProducts(updated);
  };

  const updatePrice = (id, newPriceVal) => {
    const updated = products.map(p => p.id === id ? { ...p, price: newPriceVal, boxPrice: (parseFloat(newPriceVal) + 200).toFixed(2), originalPrice: (parseFloat(newPriceVal) + 400).toFixed(2) } : p);
    saveProducts(updated);
  };

  const updateTitle = (id, newTitleVal) => {
    const updated = products.map(p => p.id === id ? { ...p, title: newTitleVal } : p);
    saveProducts(updated);
  };

  const updateProductImage = (id, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const res = reader.result;
      const updated = products.map(p => p.id === id ? { ...p, image: res, images: [res, ...(p.images || [res])] } : p);
      saveProducts(updated);
    };
    reader.readAsDataURL(file);
  };

  const deleteProduct = (id) => {
    if (confirm('Are you sure you want to remove this product?')) {
      const updated = products.filter(p => p.id !== id);
      saveProducts(updated);
    }
  };

  const updateProductDetails = (updatedProd) => {
    const updated = products.map(p => p.id === updatedProd.id ? updatedProd : p);
    saveProducts(updated);
  };

  const addTestOrder = () => {
    const testOrder = {
      id: 'ORD-' + Date.now(),
      date: new Date().toLocaleString(),
      customer: 'HE Sheikh Mohamed',
      phone: '+20 10 00000000',
      email: 'sheikh@maison.com',
      address: 'Nile Corniche, Zamalek, Cairo',
      items: [
        { title: 'GUCCI - GG Silk Jacquard Tie', quantity: 1, price: '1400.00', image: '/products/GUCCI/01-navy-green-gg-silk-jacquard-tie/GUCCI%20-%20Navy%20and%20Green%20GG%20SILKJACQUARD%20TIE.jpg' },
        { title: 'HERMÈS - H Scintillant Silk Tie (Red)', quantity: 1, price: '1600.00', image: '/products/HERMES/06-red-h-scintillant-silk-tie/Hermes%20-%20Red%20H%20scintillant%20silk%20tie.jpg' }
      ],
      total: 3000.00,
      currency: 'LE'
    };
    const updated = [testOrder, ...orders];
    setOrders(updated);
    localStorage.setItem('maison_orders_history', JSON.stringify(updated));
    setToast('Test order added successfully!');
    setTimeout(() => setToast(''), 3000);
  };

  const addProduct = (e) => {
    e.preventDefault();
    if (!newTitle || !newPrice) {
      alert('Please fill in title and price.');
      return;
    }
    const primaryImg = newImages.length > 0 ? newImages[0] : '/matching/68dab2ae-6d14-4bae-ae36-4adbcc63afa5.jpg';
    const allImgs = newImages.length > 0 ? newImages : [primaryImg];

    const item = {
      id: 'CUSTOM-' + Date.now(),
      variantId: 'gid://shopify/ProductVariant/' + Date.now(),
      title: newTitle,
      brand: newBrand,
      price: newPrice,
      boxPrice: (parseFloat(newPrice) + 200).toFixed(2),
      originalPrice: (parseFloat(newPrice) + 400).toFixed(2),
      currency: 'LE',
      image: primaryImg,
      images: allImgs,
      material: '100% Pure Silk',
      width: '7.5 CM',
      length: '147 CM',
      soldOut: false
    };
    saveProducts([item, ...products]);
    setNewTitle('');
    setNewPrice('');
    setNewImages([]);
  };

  const downloadJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(products, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute("href", dataStr);
    dlAnchor.setAttribute("download", "products.json");
    document.body.appendChild(dlAnchor);
    dlAnchor.click();
    dlAnchor.remove();
    alert('Downloaded products.json! Replace public/products.json in your project with this file and push to GitHub.');
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center p-6">
        <div className="bg-[#111] border border-[#C5A880]/40 rounded-2xl max-w-md w-full p-8 shadow-2xl text-center">
          <p className="text-[10px] uppercase tracking-[0.4em] text-[#C5A880] mb-2 font-medium">MAISON SECURE ACCESS</p>
          <h2 className="text-3xl font-light mb-6" style={{ fontFamily: "'Cormorant Garamond', serif" }}>Admin Control Panel</h2>
          <form onSubmit={(e) => {
            e.preventDefault();
            if (password === 'Maison2026!') {
              sessionStorage.setItem('maison_admin', 'true');
              sessionStorage.setItem('admin_api_key', 'Maison2026!');
              setAdminKey('Maison2026!');
              setIsAuthenticated(true);
            } else {
              alert('Incorrect Admin Password. (Default: Maison2026!)');
            }
          }} className="space-y-4">
            <input
              type="password"
              placeholder="Enter Admin Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded px-4 py-3 text-xs text-white focus:outline-none focus:border-[#C5A880] text-center"
            />
            <button type="submit" className="w-full py-3.5 bg-[#C5A880] text-black font-semibold text-xs tracking-widest uppercase rounded hover:bg-[#b3976f] transition">
              Access Dashboard
            </button>
            <p className="text-[10px] text-white/40 mt-2">Default Password: <span className="text-[#C5A880]">Maison2026!</span></p>
            <button type="button" onClick={() => { window.location.hash = ''; onClose(); }} className="text-xs text-white/60 hover:text-white underline mt-4 block mx-auto">
              Return to Storefront
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white p-6 md:p-12">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10 pb-6 border-b border-white/10">
          <div>
            <p className="text-[10px] uppercase tracking-[0.4em] text-[#C5A880] mb-1 font-medium">ADMINISTRATION SUITE</p>
            <h1 className="text-3xl md:text-4xl font-light" style={{ fontFamily: "'Cormorant Garamond', serif" }}>Maison Control Panel</h1>
          </div>
          <div className="flex gap-4 items-center flex-wrap">
            <button
              onClick={downloadJson}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs tracking-widest uppercase rounded transition shadow-lg flex items-center gap-2"
            >
              <span>📥 Download products.json</span>
            </button>
            <button
              onClick={() => {
                sessionStorage.removeItem('maison_admin');
                window.location.hash = '';
                setIsAuthenticated(false);
              }}
              className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs tracking-widest uppercase rounded transition"
            >
              Logout
            </button>
            <button
              onClick={() => { window.location.hash = ''; onClose(); }}
              className="px-5 py-2.5 bg-[#C5A880] text-black font-semibold text-xs tracking-widest uppercase rounded transition"
            >
              View Storefront
            </button>
          </div>
        </div>

        {toast && (
          <div className="mb-6 bg-[#C5A880] text-black text-xs font-semibold px-6 py-3.5 rounded-xl tracking-wider text-center shadow-2xl">
            {toast}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex gap-4 mb-8 border-b border-white/10 pb-4">
          <button
            onClick={() => setActiveTab('inventory')}
            className={`px-6 py-2.5 rounded-xl text-xs uppercase tracking-widest font-semibold transition ${
              activeTab === 'inventory' ? 'bg-[#C5A880] text-black shadow-lg' : 'bg-white/5 text-white/70 hover:bg-white/10'
            }`}
          >
            📦 Inventory Management ({products.length})
          </button>
          <button
            onClick={() => setActiveTab('sales')}
            className={`px-6 py-2.5 rounded-xl text-xs uppercase tracking-widest font-semibold transition ${
              activeTab === 'sales' ? 'bg-[#C5A880] text-black shadow-lg' : 'bg-white/5 text-white/70 hover:bg-white/10'
            }`}
          >
            📊 Sales & Visitor Analytics ({orders.length} Orders)
          </button>
          <button
            onClick={() => setActiveTab('cloud')}
            className={`px-6 py-2.5 rounded-xl text-xs uppercase tracking-widest font-semibold transition ${
              activeTab === 'cloud' ? 'bg-[#C5A880] text-black shadow-lg' : 'bg-white/5 text-white/70 hover:bg-white/10'
            }`}
          >
            🐙 GitHub Sync
          </button>
        </div>

        {activeTab === 'sales' && (
          <div className="space-y-8">
            {!adminKey ? (
              <div className="bg-[#111] border border-white/10 rounded-2xl p-8 max-w-md mx-auto text-center space-y-4 shadow-2xl">
                <h3 className="text-xl text-[#C5A880]" style={{ fontFamily: "'Cormorant Garamond', serif" }}>Admin Key Required</h3>
                <p className="text-white/60 text-xs">Please enter your admin key to access Sales & Visitor Analytics.</p>
                {salesError && (
                  <p className="text-red-400 text-xs font-semibold">{salesError === 'Wrong admin key' ? 'Wrong admin key' : salesError}</p>
                )}
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const key = adminKeyInput.trim();
                  if (key) {
                    setAdminKey(key);
                    sessionStorage.setItem('admin_api_key', key);
                    fetchSalesData(key);
                  }
                }} className="space-y-4">
                  <input
                    type="password"
                    placeholder="Enter Admin Key"
                    value={adminKeyInput}
                    onChange={(e) => setAdminKeyInput(e.target.value)}
                    className="w-full bg-black/60 border border-white/15 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-[#C5A880]"
                  />
                  <button type="submit" className="w-full py-3 bg-[#C5A880] text-black font-semibold text-xs uppercase tracking-widest rounded-xl transition hover:bg-[#b3976f]">
                    Authorize Analytics
                  </button>
                </form>
              </div>
            ) : (
              <div className="space-y-8">
                <div className="flex justify-between items-center flex-wrap gap-4">
                  <div>
                    <h3 className="text-xl text-[#C5A880] font-light" style={{ fontFamily: "'Cormorant Garamond', serif" }}>Live Shared Analytics</h3>
                    <p className="text-white/50 text-xs">Synced in real-time across all visitor devices worldwide via Upstash Redis.</p>
                  </div>
                  <button
                    onClick={() => fetchSalesData(adminKey)}
                    className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs uppercase tracking-widest font-semibold rounded-xl transition flex items-center gap-2"
                  >
                    <span>🔄 Refresh Analytics</span>
                  </button>
                </div>

                {salesError && (
                  <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs p-4 rounded-xl text-center">
                    {salesError === 'Wrong admin key' ? 'Wrong admin key' : salesError}
                  </div>
                )}

                {/* Sales Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div className="bg-[#111] border border-white/10 rounded-2xl p-6 shadow-xl flex items-center justify-between">
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-[#C5A880] mb-1">Total Revenue</p>
                      <h3 className="text-3xl font-light text-white" style={{ fontFamily: "'Cormorant Garamond', serif" }}>{stats.totalRevenue.toFixed(2)} LE</h3>
                    </div>
                    <div className="w-12 h-12 rounded-full bg-[#C5A880]/10 border border-[#C5A880]/30 flex items-center justify-center text-[#C5A880] text-lg">💰</div>
                  </div>
                  <div className="bg-[#111] border border-white/10 rounded-2xl p-6 shadow-xl flex items-center justify-between">
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-emerald-400 mb-1">Total Orders</p>
                      <h3 className="text-3xl font-light text-emerald-400" style={{ fontFamily: "'Cormorant Garamond', serif" }}>{stats.totalOrders} Orders</h3>
                    </div>
                    <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-lg">📦</div>
                  </div>
                  <div className="bg-[#111] border border-white/10 rounded-2xl p-6 shadow-xl flex items-center justify-between">
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-blue-400 mb-1">Total Website Visits</p>
                      <h3 className="text-3xl font-light text-blue-400" style={{ fontFamily: "'Cormorant Garamond', serif" }}>{stats.totalVisits} Visits</h3>
                    </div>
                    <div className="w-12 h-12 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 text-lg">👁️</div>
                  </div>
                </div>

                {/* Orders History Table */}
                <div className="bg-[#111] border border-white/10 rounded-2xl p-6 md:p-8 shadow-xl">
                  <h3 className="text-lg text-[#C5A880] uppercase tracking-wider mb-6 font-medium">Recent Customer Orders ({orders.length})</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-white/10 text-[10px] uppercase tracking-widest text-white/50">
                          <th className="p-4">Date / ID</th>
                          <th className="p-4">Customer</th>
                          <th className="p-4">Phone / Address</th>
                          <th className="p-4">Items Ordered</th>
                          <th className="p-4">Total</th>
                          <th className="p-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 text-xs">
                        {orders.length === 0 ? (
                          <tr>
                            <td colSpan="6" className="p-8 text-center text-white/40">No orders recorded yet.</td>
                          </tr>
                        ) : orders.map((order) => (
                          <tr key={order.id} className="hover:bg-white/5 transition">
                            <td className="p-4">
                              <p className="text-white font-mono">{order.id}</p>
                              <p className="text-[10px] text-white/40">{new Date(order.date).toLocaleString()}</p>
                            </td>
                            <td className="p-4">
                              <p className="text-white font-medium">{order.customer}</p>
                              <p className="text-[10px] text-white/40">{order.email}</p>
                            </td>
                            <td className="p-4">
                              <p className="text-white">{order.phone}</p>
                              <p className="text-[10px] text-white/60">{order.address}</p>
                            </td>
                            <td className="p-4">
                              <div className="space-y-2">
                                {order.items.map((it, idx) => {
                                  const imgUrl = getItemImage(it);
                                  return (
                                    <div key={idx} className="flex items-center gap-2.5">
                                      <img
                                        src={imgUrl}
                                        alt={it.title}
                                        className="w-8 h-10 object-cover rounded border border-white/10 shrink-0"
                                      />
                                      <div>
                                        <p className="text-white text-[11px] font-medium">{it.title}</p>
                                        <p className="text-[10px] text-white/50">Qty: {it.quantity} • {it.price} LE</p>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </td>
                            <td className="p-4 font-semibold text-[#C5A880] text-sm">
                              {parseFloat(order.total).toFixed(2)} {order.currency}
                            </td>
                            <td className="p-4 text-right">
                              <button
                                onClick={() => deleteOrder(order.id)}
                                className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded text-xs transition"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'cloud' && (
          <div className="bg-[#111] border border-[#C5A880]/30 rounded-3xl p-6 md:p-10 mb-12 shadow-2xl space-y-6">
            <div>
              <h3 className="text-xl text-[#C5A880] uppercase tracking-widest mb-2 font-medium" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                🐙 GitHub Repository Sync
              </h3>
              <p className="text-white/60 text-xs leading-relaxed">
                Publish your latest product inventory and changes directly to your GitHub repository (<span className="text-[#C5A880] font-mono">shehabiox/signature-app</span>). Vercel will automatically redeploy the site on every commit.
              </p>
            </div>

            <div className="space-y-4 max-w-xl">
              <div>
                <label className="block text-[11px] uppercase tracking-widest text-[#C5A880] mb-2 font-medium">GitHub Token</label>
                <div className="flex gap-3">
                  <input
                    type="password"
                    placeholder="Paste your GitHub Personal Access Token here"
                    value={githubToken}
                    onChange={(e) => setGithubToken(e.target.value)}
                    className="flex-1 bg-black/60 border border-white/15 rounded-xl px-4 py-3 text-xs text-white focus:border-[#C5A880] outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => saveToken(githubToken)}
                    className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs tracking-widest uppercase rounded-xl transition"
                  >
                    Save Token
                  </button>
                </div>
              </div>

              <div className="flex gap-4 pt-2">
                <button
                  type="button"
                  onClick={publishToGitHub}
                  disabled={syncing}
                  className="px-8 py-3.5 bg-[#C5A880] hover:bg-[#b3976f] text-black font-semibold text-xs tracking-widest uppercase rounded-xl transition disabled:opacity-50 flex items-center gap-2 shadow-lg"
                >
                  {syncing ? 'Publishing to GitHub...' : '🚀 Publish to GitHub'}
                </button>
              </div>
            </div>
          </div>
        )}

        {false && (
          <div className="space-y-8">
            {/* Sales Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="bg-[#111] border border-white/10 rounded-2xl p-6 shadow-xl flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-[#C5A880] mb-1">Total Revenue</p>
                  <h3 className="text-3xl font-light text-white" style={{ fontFamily: "'Cormorant Garamond', serif" }}>{totalRevenue.toFixed(2)} LE</h3>
                </div>
                <div className="w-12 h-12 rounded-full bg-[#C5A880]/10 border border-[#C5A880]/30 flex items-center justify-center text-[#C5A880] text-lg">💰</div>
              </div>
              <div className="bg-[#111] border border-white/10 rounded-2xl p-6 shadow-xl flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-emerald-400 mb-1">Total Orders</p>
                  <h3 className="text-3xl font-light text-emerald-400" style={{ fontFamily: "'Cormorant Garamond', serif" }}>{orders.length} Orders</h3>
                </div>
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-lg">📦</div>
              </div>
              <div className="bg-[#111] border border-white/10 rounded-2xl p-6 shadow-xl flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-blue-400 mb-1">Total Website Visits</p>
                  <h3 className="text-3xl font-light text-blue-400" style={{ fontFamily: "'Cormorant Garamond', serif" }}>{totalVisits} Visits</h3>
                </div>
                <div className="w-12 h-12 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 text-lg">👁️</div>
              </div>
            </div>

            {/* Orders History Table */}
            <div className="bg-[#111] border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
              <div className="p-6 border-b border-white/10 flex justify-between items-center flex-wrap gap-4">
                <div>
                  <h3 className="text-xl font-light tracking-wide" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                    Customer Orders History ({orders.length})
                  </h3>
                  <p className="text-[11px] text-white/50 mt-0.5">Orders placed by customers on your store.</p>
                </div>
                <button
                  onClick={addTestOrder}
                  className="px-5 py-2.5 bg-[#C5A880] text-black font-semibold text-xs tracking-widest uppercase rounded-xl hover:bg-[#b3976f] transition shadow-lg"
                >
                  + Add Test Order
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/5 text-[#C5A880] uppercase tracking-wider text-[10px]">
                      <th className="p-4">Order ID & Date</th>
                      <th className="p-4">Customer</th>
                      <th className="p-4">Phone & Address</th>
                      <th className="p-4">Items Purchased</th>
                      <th className="p-4 text-right">Total Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {orders.length === 0 ? (
                      <tr><td colSpan="5" className="text-center py-16 text-white/50 tracking-widest">No customer orders recorded yet. Orders will appear here automatically when placed.</td></tr>
                    ) : orders.map(order => (
                      <tr key={order.id} className="hover:bg-white/[0.03] transition">
                        <td className="p-4">
                          <p className="text-white font-medium">{order.id}</p>
                          <p className="text-[10px] text-white/40">{order.date}</p>
                        </td>
                        <td className="p-4">
                          <p className="text-white font-medium">{order.customer}</p>
                          <p className="text-[10px] text-white/40">{order.email}</p>
                        </td>
                        <td className="p-4">
                          <p className="text-white">{order.phone}</p>
                          <p className="text-[10px] text-white/60">{order.address}</p>
                        </td>
                        <td className="p-4">
                          <div className="space-y-2">
                            {order.items.map((it, idx) => {
                              const itemObj = typeof it === 'object' ? it : { title: it, quantity: 1, price: '', image: '/matching/68dab2ae-6d14-4bae-ae36-4adbcc63afa5.jpg' };
                              return (
                                <div key={idx} className="flex items-center gap-2.5">
                                  <img
                                    src={itemObj.image || '/matching/68dab2ae-6d14-4bae-ae36-4adbcc63afa5.jpg'}
                                    alt={itemObj.title}
                                    className="w-8 h-10 object-cover rounded border border-white/10 shrink-0"
                                  />
                                  <div>
                                    <p className="text-white text-[11px] font-medium">{itemObj.title}</p>
                                    {itemObj.price && (
                                      <p className="text-[10px] text-white/50">Qty: {itemObj.quantity} • {itemObj.price} LE</p>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </td>
                        <td className="p-4 text-right font-semibold text-[#C5A880] text-sm">
                          {parseFloat(order.total).toFixed(2)} {order.currency}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

        )}

        {activeTab === 'inventory' && (
          <>
            {/* Hero Video Management Section */}
            <div className="bg-[#111] border border-[#C5A880]/30 rounded-3xl p-6 md:p-10 mb-12 shadow-2xl relative overflow-hidden">
              <h3 className="text-xl text-[#C5A880] uppercase tracking-widest mb-2 font-medium" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                🎥 Hero Background Video Management
              </h3>
              <p className="text-white/60 text-xs mb-4">Upload a new hero video directly from your device. It will update instantly across the website.</p>
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <input
                  type="file"
                  accept="video/*"
                  onChange={async (e) => {
                    const file = e.target.files[0];
                    if (file) {
                      const token = githubToken.trim();
                      if (!token) {
                        alert('Please enter your GitHub Personal Access Token in the GitHub Sync tab first.');
                        return;
                      }
                      setToast('Uploading hero video to GitHub...');
                      try {
                        const videoPath = await uploadVideoToGitHub(file, token);
                        localStorage.setItem('maison_hero_video', videoPath);
                        setToast('Saved. The site will update in about 1 minute.');
                        setTimeout(() => setToast(''), 5000);
                      } catch (err) {
                        console.error(err);
                        alert(`Video upload error: ${err.message}`);
                        setToast('');
                      }
                    }
                  }}
                  className="bg-black/60 border border-white/15 rounded-xl px-4 py-3 text-xs text-white/70 w-full sm:w-auto file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#C5A880] file:text-black hover:file:bg-[#b3976f]"
                />
                <button
                  onClick={() => {
                    localStorage.removeItem('maison_hero_video');
                    setToast('Reset to default hero video!');
                    setTimeout(() => setToast(''), 3000);
                  }}
                  className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs tracking-widest uppercase rounded-xl transition"
                >
                  Reset to Default
                </button>
              </div>
            </div>

            {/* Add Product Section */}
        <div className="bg-[#111] border border-white/10 rounded-2xl p-6 md:p-8 mb-12 shadow-xl">
          <h3 className="text-lg text-[#C5A880] uppercase tracking-wider mb-4 font-medium">Add New Tie Drop</h3>
          <form onSubmit={addProduct} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
            <select
              value={newBrand}
              onChange={(e) => setNewBrand(e.target.value)}
              className="bg-black/50 border border-white/10 rounded px-3 py-2.5 text-xs text-white"
            >
              {BRANDS.map(b => <option key={b.name} value={b.name}>{b.name}</option>)}
            </select>
            <input
              type="text"
              placeholder="Product Title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="bg-black/50 border border-white/10 rounded px-3 py-2.5 text-xs text-white"
            />
            <input
              type="number"
              placeholder="Price in LE (e.g. 1500)"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              className="bg-black/50 border border-white/10 rounded px-3 py-2.5 text-xs text-white"
            />
            <div>
              <label className="block text-[10px] text-white/50 mb-1 uppercase tracking-wider">Product Images (Multiple)</label>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => {
                  const files = Array.from(e.target.files);
                  if (files.length > 0) {
                    Promise.all(files.map(file => {
                      return new Promise((resolve) => {
                        const reader = new FileReader();
                        reader.onloadend = () => resolve(reader.result);
                        reader.readAsDataURL(file);
                      });
                    })).then(results => {
                      setNewImages(prev => [...prev, ...results]);
                    });
                  }
                }}
                className="bg-black/50 border border-white/10 rounded px-2 py-1.5 text-[10px] text-white/70 w-full file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-[10px] file:font-semibold file:bg-[#C5A880] file:text-black hover:file:bg-[#b3976f]"
              />
              {newImages.length > 0 && (
                <p className="text-[10px] text-[#C5A880] mt-1 font-medium">✓ {newImages.length} images attached</p>
              )}
            </div>
            <button type="submit" className="py-2.5 bg-[#C5A880] text-black font-semibold text-xs tracking-widest uppercase rounded hover:bg-[#b3976f] transition">
              Add Product
            </button>
          </form>
        </div>

        {/* Products Table */}
        <div className="bg-[#111] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
          <div className="p-6 border-b border-white/10 flex justify-between items-center flex-wrap gap-4">
            <h3 className="text-lg font-light tracking-wide">Catalog Inventory ({products.length} Products)</h3>
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-black/50 border border-white/10 rounded px-4 py-2 text-xs text-white w-64"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/10 bg-white/5 text-[#C5A880] uppercase tracking-wider text-[10px]">
                  <th className="p-4">Image</th>
                  <th className="p-4">Title & Brand</th>
                  <th className="p-4">Price (LE)</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? (
                  <tr><td colSpan="5" className="text-center py-10 text-white/50">Loading catalog...</td></tr>
                ) : products.filter(p => p.title.toLowerCase().includes(searchTerm.toLowerCase())).map(product => (
                  <tr key={product.id} className="hover:bg-white/5 transition">
                    <td className="p-4 w-24">
                      <img src={product.image} alt={product.title} className="w-12 h-14 object-cover rounded border border-white/10 mb-1" />
                      <label className="text-[9px] text-[#C5A880] underline cursor-pointer block">
                        Change Image
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => updateProductImage(product.id, e.target.files[0])}
                          className="hidden"
                        />
                      </label>
                    </td>
                    <td className="p-4">
                      <p className="text-[10px] text-[#C5A880] uppercase tracking-widest">{product.brand}</p>
                      <input
                        type="text"
                        defaultValue={product.title}
                        onBlur={(e) => updateTitle(product.id, e.target.value)}
                        className="bg-black/50 border border-white/10 rounded px-2.5 py-1.5 text-xs text-white w-full mt-1 mb-0.5"
                      />
                      <p className="text-[10px] text-white/40">ID: {product.id}</p>
                    </td>
                    <td className="p-4">
                      <input
                        type="text"
                        defaultValue={product.price}
                        onBlur={(e) => updatePrice(product.id, e.target.value)}
                        className="bg-black/50 border border-white/10 rounded px-2.5 py-1.5 text-xs text-white w-24"
                      />
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => toggleSoldOut(product.id)}
                        className={`px-3 py-1.5 rounded-full text-[10px] uppercase font-semibold tracking-wider transition ${
                          product.soldOut ? 'bg-red-500/20 text-red-400 border border-red-500/40' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                        }`}
                      >
                        {product.soldOut ? 'Sold Out' : 'In Stock'}
                      </button>
                    </td>
                    <td className="p-4 text-right flex items-center justify-end gap-2">
                      <button
                        onClick={() => setEditingProduct(product)}
                        className="px-3 py-1.5 bg-[#C5A880]/20 hover:bg-[#C5A880]/30 text-[#C5A880] rounded text-xs transition"
                      >
                        Edit Details
                      </button>
                      <button
                        onClick={() => deleteProduct(product.id)}
                        className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded text-xs transition"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        </>
      )}
      </div>
      <AdminEditModal
        product={editingProduct}
        isOpen={Boolean(editingProduct)}
        onClose={() => setEditingProduct(null)}
        onSave={updateProductDetails}
      />
    </div>
  );
};

// Main App Component
export default function SignatureLanding() {
  const [isAdminRoute, setIsAdminRoute] = useState(window.location.hash === '#admin1' || window.location.pathname.includes('admin1'));

  useEffect(() => {
    if (!window.location.hash.includes('admin') && !window.location.pathname.includes('admin')) {
      const visitedSession = sessionStorage.getItem('maison_visit_counted');
      if (!visitedSession) {
        sessionStorage.setItem('maison_visit_counted', 'true');
        fetch('/api/visit', { method: 'POST' }).catch(() => {});
      }
    }

    const handleHashChange = () => {
      setIsAdminRoute(window.location.hash === '#admin1' || window.location.pathname.includes('admin1'));
    };
    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('popstate', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('popstate', handleHashChange);
    };
  }, []);

  if (isAdminRoute) {
    return <AdminDashboard onClose={() => { window.location.hash = ''; setIsAdminRoute(false); }} />;
  }

  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [caseStudiesOpen, setCaseStudiesOpen] = useState(false);
  const [thankYouOpen, setThankYouOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [storeProducts, setStoreProducts] = useState([]);

  useEffect(() => {
    async function loadStoreProducts() {
      try {
        const res = await fetch(`/products.json?t=${Date.now()}`);
        const data = await res.json();
        if (Array.isArray(data)) setStoreProducts(data);
      } catch (e) {
        console.error('Failed to load store products:', e);
      }
    }
    loadStoreProducts();
  }, []);
  const [selectedBrand, setSelectedBrand] = useState(BRANDS[0]);
  const [allProductsModalOpen, setAllProductsModalOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [aiConciergeOpen, setAiConciergeOpen] = useState(false);
  const [currency, setCurrency] = useState('LE');
  const [exchangeRates, setExchangeRates] = useState({
    LE: 1,
    USD: 0.020,
    EUR: 0.019,
    SAR: 0.075,
    AED: 0.073
  });

  useEffect(() => {
    fetch('https://open.er-api.com/v6/latest/EGP')
      .then((res) => res.json())
      .then((data) => {
        if (data && data.rates) {
          setExchangeRates({
            LE: 1,
            USD: data.rates.USD || 0.020,
            EUR: data.rates.EUR || 0.019,
            SAR: data.rates.SAR || 0.075,
            AED: data.rates.AED || 0.073
          });
        }
      })
      .catch((err) => {
        console.log('Exchange rate API fallback active:', err);
      });

    fetch('/products.json')
      .then(res => res.json())
      .then(all => {
        if (all && Array.isArray(all)) {
          all.forEach(p => {
            const img = new Image();
            img.src = p.images?.[0] || p.image;
          });
        }
      })
      .catch(e => console.log('Products preload error:', e));
  }, []);

  const convertPrice = (priceInLE) => {
    const num = parseFloat(priceInLE) || 0;
    const rate = exchangeRates[currency] || 1;
    return num * rate;
  };

  const formatPrice = (priceInLE) => {
    const converted = convertPrice(priceInLE);
    if (currency === 'LE') return `LE ${converted.toFixed(2)}`;
    if (currency === 'USD') return `$${converted.toFixed(2)}`;
    if (currency === 'EUR') return `€${converted.toFixed(2)}`;
    if (currency === 'SAR') return `${converted.toFixed(2)} SAR`;
    if (currency === 'AED') return `${converted.toFixed(2)} AED`;
    return `LE ${converted.toFixed(2)}`;
  };

  const handleNavigate = (item) => {
    if (item === 'Home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (item === 'Shop') {
      document.getElementById('brands')?.scrollIntoView({ behavior: 'smooth' });
    } else if (item === 'AI Concierge') {
      setAiConciergeOpen(true);
    } else if (item === 'The Journal') {
      setJournalOpen(true);
    } else if (item === 'Contact') {
      window.open('https://www.facebook.com/people/Signature-Elite/61591325961585/', '_blank');
    } else if (item === 'The Signature World') {
      document.getElementById('craftsmanship')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const addToCart = (product) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.id === product.id);
      if (existing) {
        return prevCart.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
    setToastMessage(`Added "${product.title}" to your collection.`);
    setTimeout(() => setToastMessage(''), 4000);
    setCartOpen(true);
  };

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const updateQuantity = (id, quantity) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    setCart((prev) => prev.map((item) => (item.id === id ? { ...item, quantity } : item)));
  };

  const handleBrandSelect = (brand) => {
    setSelectedBrand(brand);
    setTimeout(() => {
      document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatPrice, convertPrice, exchangeRates }}>
      <div className="bg-[#050505] min-h-screen text-white selection:bg-[#C5A880] selection:text-black font-sans">
        <AnnouncementBar />
      <Header cart={cart} setCartOpen={setCartOpen} searchOpen={searchOpen} setSearchOpen={setSearchOpen} onNavigate={handleNavigate} currency={currency} setCurrency={setCurrency} />
      <HeroSection
        onShopClick={() => document.getElementById('brands')?.scrollIntoView({ behavior: 'smooth' })}
        onOpenAllProducts={() => setAllProductsModalOpen(true)}
      />
      <div className="bg-gradient-to-r from-[#0d0d0d] via-[#161616] to-[#0d0d0d] py-14 px-6 text-center border-y border-[#C5A880]/30">
        <div className="max-w-4xl mx-auto">
          <p className="text-xs uppercase tracking-[0.4em] text-[#C5A880] mb-2 font-medium">BESPOKE WARDROBE HARMONY</p>
          <h3 className="text-2xl md:text-3xl text-white font-light tracking-wide mb-5" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
            Unsure Which Tie Matches Your Suit?
          </h3>
          <a
            href="#find-tie"
            className="inline-flex items-center gap-3 px-8 py-3.5 rounded-full bg-[#C5A880] text-black text-xs font-semibold tracking-[0.25em] uppercase hover:bg-[#b3976f] transition-all shadow-[0_0_30px_rgba(197,168,128,0.3)]"
          >
            <span>✨ Find Your Perfect Tie</span>
          </a>
        </div>
      </div>
      <CraftsmanshipBanner />
      <BrandFilterSection selectedBrand={selectedBrand} onBrandSelect={handleBrandSelect} products={storeProducts} />
      <ShopByCollection selectedBrand={selectedBrand} addToCart={addToCart} onQuickView={setQuickViewProduct} />
      <FindYourPerfectTie addToCart={addToCart} onQuickView={setQuickViewProduct} />
      <PressSection />
      <FaqSection />
      <Footer onOpenPrivacy={() => setPrivacyOpen(true)} onOpenTerms={() => setTermsOpen(true)} onOpenCaseStudies={() => setCaseStudiesOpen(true)} />
      <CookieConsentBanner onAccept={() => {
        setToastMessage('Cookie preferences accepted.');
        setTimeout(() => setToastMessage(''), 5000);
      }} />
      <ToastNotification message={toastMessage} />
      <JournalModal isOpen={journalOpen} onClose={() => setJournalOpen(false)} />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
      <TermsModal isOpen={termsOpen} onClose={() => setTermsOpen(false)} />
      <PrivacyModal isOpen={privacyOpen} onClose={() => setPrivacyOpen(false)} />
      <CaseStudiesModal isOpen={caseStudiesOpen} onClose={() => setCaseStudiesOpen(false)} />
      <ThankYouModal isOpen={thankYouOpen} onClose={() => setThankYouOpen(false)} />
      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} addToCart={addToCart} onQuickView={setQuickViewProduct} />
      <CartDrawer
        cartOpen={cartOpen}
        setCartOpen={setCartOpen}
        cart={cart}
        removeFromCart={removeFromCart}
        updateQuantity={updateQuantity}
      />
      <ProductQuickView
        product={quickViewProduct}
        isOpen={Boolean(quickViewProduct)}
        onClose={() => setQuickViewProduct(null)}
        addToCart={addToCart}
      />
      <AllProductsModal
        isOpen={allProductsModalOpen}
        onClose={() => setAllProductsModalOpen(false)}
        addToCart={addToCart}
        onQuickView={setQuickViewProduct}
      />
      <MaisonAICoachModal
        isOpen={aiConciergeOpen}
        onClose={() => setAiConciergeOpen(false)}
        addToCart={addToCart}
      />
      <FloatingContactWidget />
      </div>
    </CurrencyContext.Provider>
  );
}
