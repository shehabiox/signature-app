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

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-admin-key');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const adminKey = process.env.ADMIN_KEY;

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
      } catch (err) {
        orders = [];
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
      if (raw) orders = JSON.parse(raw);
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
