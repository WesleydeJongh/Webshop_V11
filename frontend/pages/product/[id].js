import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import { getProduct } from '../../lib/api'


export default function ProductDetail() {
  const router = useRouter()
  const { id } = router.query
  const [product, setProduct] = useState(null)

  useEffect(() => {
    if (id) getProduct(id).then(setProduct)
  }, [id])

  if (!product) return <p>Laden...</p>

  return (
    <div>
      <img src={product.image_url}/>
      <h3>{product.name}</h3>
      <p>{product.description}</p>

      {/* Extra artikelvelden */}
      <div className="orderNumbers">
        <p>Artikel 1: {product.article1 || '-'}</p>
        <p>Artikel 2: {product.article2 || '-'}</p>
        <p>Artikel 3: {product.article3 || '-'}</p>
      </div>
    </div>
  )
}
