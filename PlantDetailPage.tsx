import { Link, useParams } from 'react-router-dom'
import { findCategory, findPlant } from '../data/plantsData'
import { PageBackground } from '../components/PageBackground'

export function PlantDetailPage() {
  const { categoryId, subId, plantId } = useParams<{
    categoryId: string
    subId: string
    plantId: string
  }>()

  const cat = categoryId ? findCategory(categoryId) : undefined
  const plant =
    categoryId && subId && plantId ? findPlant(categoryId, subId, plantId) : undefined

  if (!cat || !plant) {
    return (
      <PageBackground
        imageUrl="https://images.unsplash.com/photo-1416879595882-3373a0480b5e?w=1920&q=80"
        overlay={0.5}
      >
        <p className="browse-error">未找到该植物。</p>
        <Link className="browse-back" to="/browse">
          返回首页
        </Link>
      </PageBackground>
    )
  }

  const isFlower = cat.id === 'flowers'

  return (
    <PageBackground imageUrl={cat.backgroundImage} overlay={0.5}>
      <header className="browse-head browse-head--compact">
        <Link className="browse-back" to={`/browse/${cat.id}/${subId}`}>
          ← 返回列表
        </Link>
        <h1 className="browse-head__title">{plant.name}</h1>
        <p className="browse-head__sub">{cat.name} · 科普详情</p>
      </header>

      <article className="detail-card">
        <section className="detail-section">
          <h2>这是什么？</h2>
          <p>{plant.whatIsIt}</p>
        </section>
        <section className="detail-section">
          <h2>适合养在什么地方？</h2>
          <p>{plant.suitablePlace}</p>
        </section>
        <section className="detail-section">
          <h2>毒性说明</h2>
          <p>{plant.toxicity}</p>
        </section>
        <section className="detail-section">
          <h2>怎么种植？</h2>
          <p>{plant.howToPlant}</p>
        </section>
        <section className="detail-section">
          <h2>怎么养护？</h2>
          <p>{plant.howToCare}</p>
        </section>

        {isFlower ? (
          <>
            <section className="detail-section">
              <h2>这种花有毒吗？</h2>
              <p>{plant.flowerToxic ?? '请参考上文毒性说明。'}</p>
            </section>
            <section className="detail-section">
              <h2>花语</h2>
              <p>{plant.flowerMeaning ?? '—'}</p>
            </section>
            <section className="detail-section">
              <h2>适合什么人养？</h2>
              <p>{plant.suitableForWhom ?? '一般爱好者均可尝试，注意安全与过敏史。'}</p>
            </section>
          </>
        ) : null}
      </article>
    </PageBackground>
  )
}
