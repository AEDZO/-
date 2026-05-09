import { Link, useParams } from 'react-router-dom'
import { findCategory } from '../data/plantsData'
import { PageBackground } from '../components/PageBackground'

export function SubCategoryPage() {
  const { categoryId } = useParams<{ categoryId: string }>()
  const cat = categoryId ? findCategory(categoryId) : undefined

  if (!cat) {
    return (
      <PageBackground
        imageUrl="https://images.unsplash.com/photo-1416879595882-3373a0480b5e?w=1920&q=80"
        overlay={0.5}
      >
        <p className="browse-error">未找到分类。</p>
        <Link className="browse-back" to="/browse">
          返回首页
        </Link>
      </PageBackground>
    )
  }

  return (
    <PageBackground imageUrl={cat.backgroundImage} overlay={0.48}>
      <header className="browse-head browse-head--compact">
        <Link className="browse-back" to="/browse">
          ← 返回
        </Link>
        <h1 className="browse-head__title">{cat.name}</h1>
        <p className="browse-head__sub">{cat.description}</p>
      </header>
      <ul className="oval-list" aria-label="细分类">
        {cat.subs.map((s) => (
          <li key={s.id}>
            <Link className="oval-pill" to={`/browse/${cat.id}/${s.id}`}>
              {s.name}
            </Link>
          </li>
        ))}
      </ul>
    </PageBackground>
  )
}
