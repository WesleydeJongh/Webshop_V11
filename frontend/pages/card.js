import Link from 'next/link' // Importeer de 'Link' component van Next.js voor navigatie tussen pagina's
import { useEffect, useState } from 'react' // Importeer React hooks: useEffect (voor side-effects zoals data ophalen) en useState (voor state management)
import { getCardProducts } from '../lib/api' // Importeer onze API-functie die producten ophaalt
import { checkIDs, getCart, clearStorage, addToCart, decreaseCart, removeFromCart } from '../utils/localStorage' // Importeer functies om met localStorage te praten


export default function Card() {

    const [getCard, setGetCard] = useState([]) // krijg card key uit local storage, dus ID en QTY
    const [getCardIDs, setGetCardIDs] = useState([]) // krijg ID array uit local storage, deze ID's kan je gebruiken om bij de API de artikelen op te vragen
    const [products, setProdcuts] = useState([]) // lijst met opgevraagde producten
    const [test, setTest] = useState(0)

    // ---------------- DATA OPHALEN ----------------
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
    

    // API
    useEffect(() => { // voer uit bij verandering van specifiek variable, deze vind je laatste regel.
      // Roep de API-functie aan om producten op te halen
      getCardProducts(getCardIDs).then((res) => { // then = reactie op async functie, wacht op reactie then(); 'res' staat voor response
        setProdcuts(res || [])
      })
    }, [getCardIDs]); // als deze variable veranderen, wordt useEffect opnieuw uitgevoerd
    // END

    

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

            <div className="cardPicture">
              <img src={p.image_url}/>
            </div>

            <div className="cardText">
                <Link href={`/product/${p.id}`}><h3>{p.name}</h3></Link>
                <p>{p.description}</p>
                <p> </p>
            </div>



          </div>
        ))}
        </div>



        
    </div>

  )
}
