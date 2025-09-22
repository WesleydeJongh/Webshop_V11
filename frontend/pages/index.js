
import Link from 'next/link' // Importeer de 'Link' component van Next.js voor navigatie tussen pagina's
import { useEffect, useState } from 'react' // Importeer React hooks: useEffect (voor side-effects zoals data ophalen) en useState (voor state management)
import { getProducts } from '../lib/api' // Importeer onze API-functie die producten ophaalt
import { addSample, clearStorage, addToCart, decreaseCart, removeFromCart, checkIDs } from '../utils/localStorage' // Importeer functies om met localStorage te praten



export default function Home() {

  //// ---------------- STATE VARIABELEN ----------------
    const [items, setItems] = useState([]) // 'items' bevat de lijst met producten die we laten zien op de pagina
    const [total, setTotal] = useState(0) // 'total' bevat het totaal aantal producten in de database (niet alleen de huidige pagina)
    const [limit, setLimit] = useState(36) // 'limit' bepaalt hoeveel producten we per pagina willen laten zien
    const [offset, setOffset] = useState(0) //'offset' bepaalt vanaf welk product we starten met ophalen Bijvoorbeeld: offset = 0 → eerste pagina, offset = 12 → tweede pagina
    const [typedItem, setTypedItem] = useState('') // deze waarde is de getypte waarde onChange
    const [searchItem, setSearchItem] = useState('') // deze waarde gaat naar de API, maar pas als er voor een bepaalde tijd niet is getyped
    const [qtyItems, setQtyItems] = useState({}) // elke product op de pagina heeft zijn eigen quantity nodig
    const [arrayOfIDs, setArrayOfIDs] = useState([]); // array met alle ID's die in de winkelman zitten
  //// END

  //// ---------------- DATA OPHALEN ----------------
    useEffect(() => { // voer uit bij verandering van specifiek variable, deze vind je laatste regel.
      // Roep de API-functie aan om producten op te halen
      getProducts(limit, offset, searchItem).then((res) => { // then = reactie op async functie, wacht op reactie then(); 'res' staat voor response
        setItems(res.items || [])
        setTotal(res.total || 0)
        //console.log(res)
      })
    }, [limit, offset, searchItem]) // als deze variable veranderen, wordt useEffect opnieuw uitgevoerd
  //// END

  //// ---------------- ZOEKVELD ----------------
    // Zoek veld waarde updaten
    function handleChange(e) { 
      setTypedItem(e.target.value);
    };

    // 'debounce' zoekveld, update de te zoeken item pas als deze waarde niet veranderd voor #tijd.
    useEffect(() => {
      const timer = setTimeout(() => {
        setSearchItem(typedItem); // pas na 1 sec niet typen wordt dit gezet
        setOffset(0)
      }, 1000); // tijd in ms
      return () => clearTimeout(timer); // reset timer als er weer getypt wordt
    }, [typedItem]);
  //// END


  //// ---------------- WINKELMAND ACHTIGE DINGEN ----------------
    // item quantity updaten per item, elke item heeft zijn eigen quantity (alleen als de quantity veranderd.) zodat je dit aantal direct kan toevoegen aan winkelmand
    const handleQuantityChange = (id, value) => {
    setQtyItems((prev) => ({
      ...prev,
      [id]: Math.max(1, Number(value) || 1), // minimaal 1
    }));
    //console.log(qtyItems)
    };

    // ID lijst om te kijken of het artikel in de winkelmand zit
    useEffect(() => {
      const update = () => setArrayOfIDs(checkIDs());
      update();

      window.addEventListener('cart:updated', update);
      return () => {
        window.removeEventListener('cart:updated', update); // clean je eventListener, moet altijd.
      };
    }, []);
  //// END


  //// ---------------- PAGINAS ----------------
    // Naar de volgende pagina gaan
    const next = () => {
      // Controleer of we nog niet voorbij het laatste product zijn
      if (offset + limit < total) {
        // Verhoog de offset zodat we de volgende reeks producten ophalen
        setOffset(offset + limit)
      }
    }
  
    // Naar de vorige pagina gaan
    const prev = () => {
      // Controleer of we niet onder 0 gaan
      if (offset - limit >= 0) {
        // Verlaag de offset zodat we de vorige reeks producten ophalen
        setOffset(offset - limit)
      }
    }
  //// END


  function log( ){
    console.log(arrayOfIDs)
  }



  //// ---------------- HTML / RENDERING ----------------
  return (

    <div > {/* MAIN GRID ARTIKELEN */}
      <div className="headerContainer">
        <input 
          className="searchField"
          type="text" 
          placeholder="Zoek..."
          value={typedItem}
          onChange={handleChange}
        />

        <button onClick={addSample}> Sample localStorage </button>
        <button onClick={clearStorage}> Clear localStorage </button>
        <button onClick={log}> debug console log</button>
      </div>
     
      <div className="grid"> {/* MAIN GRID ARTIKELEN */}
        {items.map(p => (  
          <div key={p.id} className="card">

            <div className="cardPicture">
              <img src={p.image_url}/>
            </div>

            <div className="cardText">
                <Link href={`/product/${p.id}`}><h3>{p.name} {arrayOfIDs.includes(p.id)?'-- **in winkelmand!**':''}</h3></Link>
                <p>{p.description}</p>
                <p> </p>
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


      {/* PAGINERING KNOPPEN */}
      <div style={{display:'flex', gap:8, marginTop:16}}>
        <button 
          className="button secondary" 
          onClick={prev} 
          disabled={offset === 0}
        >
          Vorige
        </button>
        <button 
          className="button" 
          onClick={next} 
          disabled={offset + limit >= total}
        >
          Volgende
        </button>
        <span style={{alignSelf:'center'}}>Pagina : {(offset / limit) + 1} van {Math.ceil(total / limit)}</span>
      </div>
      
    </div>
  )
}
