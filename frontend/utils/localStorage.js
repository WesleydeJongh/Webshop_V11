


// Controleer of we in de browser zitten
const isBrowser = () => typeof window !== "undefined";




export function addSample() {
  if (isBrowser()) {
    const cartItem = [
                        {"id":1,"Quantity":1},
                        {"id":3,"Quantity":33},
                        {"id":5,"Quantity":55},
                        {"id":7,"Quantity":77},
                    ];

    localStorage.setItem('cart', JSON.stringify(cartItem))
    notifyCartUpdated();
  }
}

export const clearStorage = () => {
  if (isBrowser()) {
    localStorage.clear();
    notifyCartUpdated();
  }
};





const CART_KEY = "cart";

// Haal winkelmand op uit localStorage
export function getCart() {
  const storedCart = localStorage.getItem(CART_KEY);
  return storedCart ? JSON.parse(storedCart) : [];
}

// Sla winkelmand op in localStorage
export function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  notifyCartUpdated();
}

// Zodat je op andere pagina's een winkelmand update eventListener kan maken.
const notifyCartUpdated = () => { 
  if (isBrowser()) {
    window.dispatchEvent(new Event('cart:updated'));
  }
};

// Reken uit hoeveel items er in de winkelmand zitten
export const getCartLength = () => {
  if (isBrowser()) {
    const cart = getCart();
    return cart.reduce((total, item) => total + (item.quantity || 1), 0);
  }
  return 0;
};

// Voeg item toe of verhoog quantity
export function addToCart(id, quantity = 1) {
  const cart = getCart();
  const existingItem = cart.find(item => item.id === id);

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({ id, quantity });
  }

  saveCart(cart);
}

// Verlaag quantity met 1 of verwijder item
export function decreaseCart(id) {
  const cart = getCart();
  const existingItem = cart.find(item => item.id === id);

  if (existingItem) {
    existingItem.quantity -= 1;
    if (existingItem.quantity <= 0) {
      // verwijder item als quantity 0 of lager is
      const updatedCart = cart.filter(item => item.id !== id);
      saveCart(updatedCart);
      return;
    }
  }
  saveCart(cart);
}

// Verwijder item uit winkelmand
export function removeFromCart(id) {
  const cart = getCart().filter(item => item.id !== id);
  saveCart(cart);
}


// Verkrijg een lijst met alle ID's in de winkelmand, voor een check of dit artikel in de winkelmand zit
export function checkIDs() {
  if (isBrowser()) {
    const cart = getCart();
    const arrayOfIDs = cart.map(item => item.id);
    //console.log(arrayOfIDs)
    return arrayOfIDs;
  }
}

