// Shopify Storefront API client helper
const domain = import.meta.env.VITE_SHOPIFY_DOMAIN;
const storefrontAccessToken = import.meta.env.VITE_SHOPIFY_STOREFRONT_TOKEN;

if (!domain || !storefrontAccessToken) {
  console.warn('Warning: VITE_SHOPIFY_DOMAIN or VITE_SHOPIFY_STOREFRONT_TOKEN is not defined in environment variables.');
}

export async function shopifyFetch(query, variables = {}) {
  if (!domain || !storefrontAccessToken) {
    console.error('Shopify credentials are missing. Please configure VITE_SHOPIFY_DOMAIN and VITE_SHOPIFY_STOREFRONT_TOKEN.');
    return null;
  }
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
