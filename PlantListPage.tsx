import { Link, useParams } from 'react-router-dom'
import { findCategory } from '../data/plantsData'
import { PageBackground } from '../components/PageBackground'

export function PlantListPage() {
  const { categoryId, subId } = useParams<{ categoryId: string; subId: string }>()
  const cat = categoryId ? findCategory(categoryId) : undefined
  const sub = cat?.subs.find((x) => x.id === subId)

  if (!cat || !sub) {
    return (
      <PageBackground
        imageUrl="https://images.unsplash.com/photo-1416879595882-3373a0480b5e?w=1920&q=80"
        overlay={0.5}
      >
        <p className="browse-error">未找到该类别。</p>
        <Link className="browse-back" to="/browse">
          返回首页
        </Link>
      </PageBackground>
    )
  }

  return (
    <PageBackground imageUrl={cat.backgroundImage} overlay={0.48}>
      <header className="browse-head browse-head--compact">
        <Link className="browse-back" to={`/browse/${cat.id}`}>
          ← 返回 {cat.name}
        </Link>
        <h1 className="browse-head__title">{sub.name}</h1>
        <p className="browse-head__sub">选择植物查看科普详情</p>
      </header>
      <ul className="oval-list" aria-label="植物列表">
        {sub.plants.map((p) => (
          <li key={p.id}>
            <Link className="oval-pill" to={`/browse/${cat.id}/${sub.id}/${p.id}`}>
              {p.name}
            </Link>
          </li>
        ))}
      </ul>
    </PageBackground>
  )
}
