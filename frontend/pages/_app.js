
import '../styles/globals.css'
import '../styles/index.css'

import Link from 'next/link'
import { useState, useEffect } from "react";
import { getCartLength } from "../utils/localStorage";


export default function MyApp({ Component, pageProps }) {

  //// ---------------- winkelmandje quantity ----------------
    const [cartQty, setCartQty] = useState(0);

    useEffect(() => {
      const update = () => setCartQty(getCartLength());
      update();

      window.addEventListener('cart:updated', update);
      return () => {
        window.removeEventListener('cart:updated', update); // clean je eventListener, moet altijd.
      };
    }, []);
  //// END


  return (
    <>
      {/* Simpele header navigatie */}
      <div className="header">
        <Link href="/">Artikelen</Link>
        <Link href="/card">Winkelmand</Link>
        <p>{cartQty}</p>
      </div>
      <div className="container">
        <Component {...pageProps} />
      </div>
      <div className="footer">bestel applicatie ©</div>
    </>
  )
}
