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
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-admin-key');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const adminKey = process.env.ADMIN_KEY;
  const clientKey = req.headers['x-admin-key'];
  if (!adminKey || clientKey !== adminKey) {
    return res.status(401).json({ error: 'Unauthorized: Invalid or missing x-admin-key' });
  }

  try {
    let orders = [];
    try {
      const rawOrders = await redisCmd('GET', 'maison_orders');
      if (rawOrders) orders = JSON.parse(rawOrders);
    } catch (e) {
      orders = [];
    }

    let visits = 0;
    try {
      const rawVisits = await redisCmd('GET', 'total_visits');
      if (rawVisits) visits = parseInt(rawVisits, 10) || 0;
    } catch (e) {
      visits = 1;
    }

    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((acc, o) => acc + (parseFloat(o.total) || 0), 0);

    return res.status(200).json({
      totalRevenue,
      totalOrders,
      totalVisits: Math.max(visits, 1)
    });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
