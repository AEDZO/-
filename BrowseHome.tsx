import { Link } from 'react-router-dom'
import { MAIN_CATEGORIES } from '../data/plantsData'
import { PageBackground } from '../components/PageBackground'

/** 二级界面（五大分类）背景：替换 public/browse-home-bg.png 即可 */
const BROWSE_HOME_BG = 'browse-home-bg.png'

export function BrowseHome() {
  return (
    <PageBackground
      imageUrl={BROWSE_HOME_BG}
      overlay={0.44}
      backgroundPosition="center 36%"
    >
      <header className="browse-head">
        <h1 className="browse-head__title">植予</h1>
        <p className="browse-head__sub">五大分类 · 探索作物与园艺</p>
      </header>
      <nav className="oval-grid oval-grid--five" aria-label="主分类">
        {MAIN_CATEGORIES.map((c) => (
          <Link key={c.id} className="oval-tile" to={`/browse/${c.id}`}>
            <span className="oval-tile__name">{c.name}</span>
            <span className="oval-tile__desc">{c.description}</span>
          </Link>
        ))}
      </nav>
    </PageBackground>
  )
}
