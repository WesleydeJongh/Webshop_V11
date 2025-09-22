
export const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Get all products, met zoek filter, geen zoekopdracht is alles.
export async function getProducts(limit = 12, offset = 0, searchItem) {
  const res = await fetch(`${API_URL}/search?limit=${limit}&offset=${offset}&searchItem=${searchItem}`);

  console.log(`${API_URL}/search?limit=${limit}&offset=${offset}&searchItem=${searchItem}`)

  return res.json();
}

// Get 1 product, bij detail pagina per artikel
export async function getProduct(id) {
  const res = await fetch(`${API_URL}/products/${id}`);

  console.log(`${API_URL}/products/${id}`);

  return res.json();
}

// API request list of products that should be in the card
export async function getCardProducts(listOfIDs) {

  const res = await fetch(`${API_URL}/card`, {
    method: "POST",
    headers: { "Content-Type": "application/json"},
    body: JSON.stringify({listOfIDs})
  });

  console.log(`${API_URL}/card`);
  
  if (!res.ok) throw new Error('get CardProducts request failed');
  return res.json();
}



