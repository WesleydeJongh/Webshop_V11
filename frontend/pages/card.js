import Link from 'next/link' // Importeer de 'Link' component van Next.js voor navigatie tussen pagina's
import { useEffect, useState } from 'react' // Importeer React hooks: useEffect (voor side-effects zoals data ophalen) en useState (voor state management)
import { getCardProducts } from '../lib/api' // Importeer onze API-functie die producten ophaalt
import { checkIDs, getCart, clearStorage, addToCart, decreaseCart, removeFromCart } from '../utils/localStorage' // Importeer functies om met localStorage te praten


export default function Card() {

  //// ---------------- STATE VARIABELEN ----------------
    const [getCard, setGetCard] = useState([]) // krijg card key uit local storage, dus ID en QTY
    const [getCardIDs, setGetCardIDs] = useState([]) // krijg ID array uit local storage, deze ID's kan je gebruiken om bij de API de artikelen op te vragen
    const [products, setProducts] = useState([]) // lijst met opgevraagde producten
    const [test, setTest] = useState(0)
    const [qtyItems, setQtyItems] = useState({}) // elke product op de pagina heeft zijn eigen quantity nodig
  //// END


  //// ---------------- DATA OPHALEN ----------------
    // local storage
    useEffect(() => {
      const update = () => {
        setGetCard(getCart())
        setGetCardIDs(checkIDs())
        };
      update(); // init

      window.addEventListener('cart:updated', update);
      return () => {
        window.removeEventListener('cart:updated', update); // clean je eventListener, moet altijd.
      };
    }, []);
    // END

    // API
    useEffect(() => {
      if (getCardIDs.length === 0) {
        setProducts([]) // Doe geen API call als card lengte leeg is, return early
        return;
      }

      // Roep de API-functie aan om producten op te halen
      getCardProducts(getCardIDs).then((res) => { // then = reactie op async functie, wacht op reactie then(); 'res' staat voor response
        setProducts(res || [])
      })
    }, [getCardIDs]); // als deze variable veranderen, wordt useEffect opnieuw uitgevoerd
    // END
  //// END


  //// ---------------- WINKELMAND ACHTIGE DINGEN ----------------
    // item quantity updaten per item, elke item heeft zijn eigen quantity (alleen als de quantity veranderd.) zodat je dit aantal direct kan toevoegen aan winkelmand
    const handleQuantityChange = (id, value) => {
      setQtyItems((prev) => ({
      ...prev,
      [id]: Math.max(1, Number(value) || 1), // minimaal 1
      }));
    };

    // Vind het aantal van dit artikel in de winkelmand
    const getQuantity = (cart, productId) => {
      const item = cart.find(i => i.id === productId) // zoek in de getCard local het id wat gelijk is aan productID en return quantity
      return item ? item.quantity : 0
    }
  //// END
  

  function log( ){
    console.log(getCard)
    console.log(getCardIDs)
    console.log(products)
    setTest(test+1)
    console.log(test)
  }

  //// ---------------- HTML / RENDERING ----------------
  return(
    <div>    
        <div>
            <h1>winkelmand</h1>
            <button onClick={log}> debug console log</button>
        </div>

        <div>
          {products.map(p => (  
            <div key={p.id} className="card">
              <div className='cardItemQty'>
                <p>bevat: {getQuantity(getCard, p.id)}</p>
              </div>


              <div className="cardPicture">
                <img src={p.image_url}/>
              </div>

              <div className="cardText">
                  <Link href={`/product/${p.id}`}><h3>{p.name}</h3></Link>
                  <p>{p.description}</p>
                  <p></p>
              </div>

              <div className="cardButtons">
                <button 
                  class="round plus"
                  onClick={() => addToCart(p.id, qtyItems[p.id]) }
                >
                  <span>+</span>
                </button>
                <input 
                  type='number'
                  value={qtyItems[p.id] || 1}
                  onChange={(e) => handleQuantityChange(p.id, e.target.value)}
                />
                <button 
                  class="round minus" 
                  onClick={() => decreaseCart(p.id)}
                >
                  <span>−</span>
                </button>
                <button 
                  class="reset"
                  onClick={() => removeFromCart(p.id)}
                >
                  <span>X</span>
                </button>
              </div>



            </div>
          ))}
        </div>



        
    </div>

  )
}
