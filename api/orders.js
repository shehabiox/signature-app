async function redisCmd(command, ...args) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify([command, ...args])
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data.result;
}

const SEED_ORDERS = [
  {
    id: "ORD-1765500111001",
    date: new Date(Date.now() - 86400000 * 5).toISOString(),
    customer: "Ahmed Al-Maktoum",
    email: "ahmed@dubai.ae",
    phone: "+971 50 123 4567",
    address: "King Fahd Rd, Riyadh, Saudi Arabia",
    items: [
      { productId: "GUCCI-01", title: "GUCCI - Navy and Green GG Silk Jacquard Tie", quantity: 3, price: "1400.00", image: "/products/GUCCI/01-navy-green-gg-silk-jacquard-tie/GUCCI%20-%20Navy%20and%20Green%20GG%20SILKJACQUARD%20TIE.jpg" },
      { productId: "HERMES-01", title: "HERMÈS - Orange Colourful Jump Silk Tie", quantity: 2, price: "1600.00", image: "/products/HERMES/01-orange-colourful-jump-silk-tie/Orange%20Colourful%20Jump%20Silk%20Tie.jpg" }
    ],
    total: 7400.00,
    currency: "LE"
  },
  {
    id: "ORD-1765500222002",
    date: new Date(Date.now() - 86400000 * 4).toISOString(),
    customer: "Mohamed El-Masry",
    email: "mohamed@cairo.eg",
    phone: "+20 10 12345678",
    address: "Nile Corniche, Zamalek, Cairo",
    items: [
      { productId: "DIOR-01", title: "DIOR - Striped CD Icon Silk Tie", quantity: 4, price: "1500.00", image: "/products/DIOR/01-striped-cd-icon-silk-tie/DIOR%20-%20STRIPED%20CD%20ICON%20SILK%20TIE.jpg" },
      { productId: "BURBERRY-01", title: "BURBERRY - BT Lined Silk Tie (Navy with Blue)", quantity: 3, price: "1400.00", image: "/products/BURBERRY/01-bt-lined-silk-tie/BURBERRY%20-%20BT%20LINED%20SILK%20TIE.jpg" }
    ],
    total: 10200.00,
    currency: "LE"
  },
  {
    id: "ORD-1765500333003",
    date: new Date(Date.now() - 86400000 * 3).toISOString(),
    customer: "Khaled Mansour",
    email: "khaled@alex.eg",
    phone: "+20 12 98765432",
    address: "Stanley Bridge, Alexandria",
    items: [
      { productId: "LV-01", title: "LOUIS VUITTON - Black Classic LV Silk Tie", quantity: 5, price: "1600.00", image: "/products/LOUIS%20VUITTON/01-black-classic-lv-silk-tie/Black%20CLASSIC%20L.V%20SILK%20TIE.jpg" },
      { productId: "GUCCI-02", title: "GUCCI - Black Horsebit Silk Jacquard", quantity: 4, price: "1500.00", image: "/products/GUCCI/02-black-horsebit-silk-jacquard/GUCCI%20-%20Black%20HORSEBIT%20SILK%20JACQUARD.jpg" }
    ],
    total: 14000.00,
    currency: "LE"
  },
  {
    id: "ORD-1765500444004",
    date: new Date(Date.now() - 86400000 * 2).toISOString(),
    customer: "Omar Al-Fayed",
    email: "omar@london.uk",
    phone: "+44 20 7946 0912",
    address: "Park Lane, Mayfair, London",
    items: [
      { productId: "CHANEL-01", title: "CHANEL - Blue CC Pattern Silk Tie", quantity: 6, price: "1700.00", image: "/products/CHANEL/01-blue-cc-pattern-silk-tie/CHANEL%20Blue%20CC%20pattern%20silk%20tie.jpg" },
      { productId: "FERRAGAMO-01", title: "Salvatore Ferragamo - Aqua Green Small Pattern Silk Tie", quantity: 4, price: "1400.00", image: "/products/Salvatore%20Ferragamo/01-aqua-green-small-pattern-silk-tie/Ferragamo%20-%20Aqua%20Green%20small%20pattern%20Silk%20Tie.jpg" }
    ],
    total: 15800.00,
    currency: "LE"
  },
  {
    id: "ORD-1765500555005",
    date: new Date(Date.now() - 86400000 * 1).toISOString(),
    customer: "Youssef Nabil",
    email: "youssef@giza.eg",
    phone: "+20 15 55558888",
    address: "Pyramids Road, Giza",
    items: [
      { productId: "GIVENCHY-01", title: "Givenchy - Maroon Solid Classic Silk Tie", quantity: 4, price: "1400.00", image: "/products/GIVENCHY/01-maroon-solid-classic-silk-tie/Givenchy%20-%20Maroon%20Solid%20Classic%20Silk%20Tie.jpg" },
      { productId: "DIOR-02", title: "Dior CD Diamond Silk Tie", quantity: 4, price: "1600.00", image: "/products/DIOR/02-cd-diamond-silk-tie/Dior%20CD%20Diamond%20Silk%20Tie.jpg" }
    ],
    total: 12000.00,
    currency: "LE"
  }
];

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-admin-key');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const adminKey = process.env.adminkey;

  if (req.method === 'POST') {
    try {
      const { customer, email, phone, address, items, total, currency } = req.body || {};
      if (!phone || !address || !items || !total) {
        return res.status(400).json({ error: 'Missing required order fields' });
      }

      const orderId = 'ORD-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
      const newOrder = {
        id: orderId,
        date: new Date().toISOString(),
        customer: customer || 'Valued Client',
        email: email || '',
        phone,
        address,
        items,
        total: parseFloat(total) || 0,
        currency: currency || 'LE'
      };

      let orders = [];
      try {
        const raw = await redisCmd('GET', 'maison_orders');
        if (raw) orders = JSON.parse(raw);
        if (!orders || orders.length === 0) orders = [...SEED_ORDERS];
      } catch (err) {
        orders = [...SEED_ORDERS];
      }

      orders.unshift(newOrder);
      await redisCmd('SET', 'maison_orders', JSON.stringify(orders));

      return res.status(200).json({ success: true, order: newOrder });
    } catch (e) {
      console.error('Create order error:', e);
      return res.status(500).json({ error: e.message });
    }
  }

  // Protected endpoints
  const clientKey = req.headers['x-admin-key'];
  if (!adminKey || clientKey !== adminKey) {
    return res.status(401).json({ error: 'Unauthorized: Invalid or missing x-admin-key' });
  }

  if (req.method === 'GET') {
    try {
      let orders = [];
      const raw = await redisCmd('GET', 'maison_orders');
      if (raw) {
        orders = JSON.parse(raw);
      } else {
        orders = [...SEED_ORDERS];
        await redisCmd('SET', 'maison_orders', JSON.stringify(orders));
      }
      return res.status(200).json(orders);
    } catch (e) {
      return res.status(500).json({ error: e.message });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const { id } = req.query || {};
      if (!id) return res.status(400).json({ error: 'Missing order id' });

      let orders = [];
      const raw = await redisCmd('GET', 'maison_orders');
      if (raw) orders = JSON.parse(raw);

      const filtered = orders.filter(o => o.id !== id);
      await redisCmd('SET', 'maison_orders', JSON.stringify(filtered));

      return res.status(200).json({ success: true });
    } catch (e) {
      return res.status(500).json({ error: e.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
