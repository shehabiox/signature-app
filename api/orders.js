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
