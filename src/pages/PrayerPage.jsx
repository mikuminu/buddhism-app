import { useState, useEffect } from 'react'
import './PrayerPage.css'

const FAVORITES_KEY = 'buddhism_prayer_favorites'

const PRAYER_CATEGORIES = [
  { id: 'all', label: '전체' },
  { id: 'sutra', label: '경전' },
  { id: 'chant', label: '염불' },
  { id: 'meditation', label: '명상' },
  { id: 'ritual', label: '예불' },
]

// YouTube 검색 URL (조회수 높은 순: sp=CAMSAhAB)
const YT = (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&sp=CAMSAhAB`

const PRAYERS = [
  {
    id: 1,
    category: 'sutra',
    title: '반야심경',
    subtitle: '般若心經',
    desc: '지혜의 완성을 담은 불교 핵심 경전. 마음의 평화를 찾아드립니다.',
    duration: '약 10분',
    icon: '📿',
    color: '#8B5E1A',
    bgColor: '#FDF0DC',
    url: YT('반야심경 독송'),
  },
  {
    id: 2,
    category: 'sutra',
    title: '천수경',
    subtitle: '千手經',
    desc: '관세음보살의 천 개의 손과 눈으로 중생을 구제하는 경전.',
    duration: '약 30분',
    icon: '🕯️',
    color: '#6B4226',
    bgColor: '#FFF3E0',
    url: YT('천수경 독송'),
  },
  {
    id: 3,
    category: 'chant',
    title: '관세음보살 염불',
    subtitle: '觀世音菩薩',
    desc: '자비로운 관세음보살님을 부르는 염불. 마음의 안정을 가져다 줍니다.',
    duration: '약 1시간',
    icon: '🌸',
    color: '#C17F24',
    bgColor: '#FFF8E7',
    url: YT('관세음보살 염불'),
  },
  {
    id: 4,
    category: 'chant',
    title: '나무아미타불',
    subtitle: '南無阿彌陀佛',
    desc: '아미타불의 극락세계로 인도하는 염불. 신심을 깊게 합니다.',
    duration: '약 1시간',
    icon: '☸️',
    color: '#E8A838',
    bgColor: '#FFFDE7',
    url: YT('나무아미타불 염불'),
  },
  {
    id: 5,
    category: 'ritual',
    title: '새벽 예불',
    subtitle: '曉晨 禮佛',
    desc: '사찰의 고요한 새벽 예불 영상. 하루를 경건하게 시작하세요.',
    duration: '약 40분',
    icon: '🌅',
    color: '#5C3D11',
    bgColor: '#FFF3E0',
    url: YT('사찰 새벽예불'),
  },
  {
    id: 6,
    category: 'sutra',
    title: '금강경',
    subtitle: '金剛經',
    desc: '다이아몬드처럼 단단한 지혜를 담은 대승불교 핵심 경전.',
    duration: '약 50분',
    icon: '💎',
    color: '#7B5EA7',
    bgColor: '#F3EFF8',
    url: YT('금강경 독송'),
  },
  {
    id: 7,
    category: 'meditation',
    title: '불교 명상 음악',
    subtitle: '冥想 音樂',
    desc: '마음을 고요히 하는 티베트 싱잉볼과 불교 명상 음악.',
    duration: '약 2시간',
    icon: '🎵',
    color: '#2E7D72',
    bgColor: '#E8F5F3',
    url: YT('불교 명상음악'),
  },
  {
    id: 8,
    category: 'sutra',
    title: '법화경',
    subtitle: '法華經',
    desc: '모든 생명의 깨달음을 설하는 대승불교의 꽃. 관음보살의 공덕.',
    duration: '약 1시간',
    icon: '🪷',
    color: '#C17F24',
    bgColor: '#FFF8E7',
    url: YT('법화경 독송'),
  },
  {
    id: 9,
    category: 'chant',
    title: '지장보살 염불',
    subtitle: '地藏菩薩',
    desc: '지옥 중생까지 제도하겠다는 지장보살의 대원력 염불.',
    duration: '약 1시간',
    icon: '🕊️',
    color: '#546E7A',
    bgColor: '#ECEFF1',
    url: YT('지장보살 염불'),
  },
  {
    id: 10,
    category: 'meditation',
    title: '참선 수행',
    subtitle: '參禪 修行',
    desc: '마음의 본래 모습을 찾는 선 수행 안내. 초보자도 쉽게 따라할 수 있습니다.',
    duration: '약 30분',
    icon: '🧘',
    color: '#4CAF50',
    bgColor: '#F1F8F1',
    url: YT('참선 명상 수행'),
  },
  {
    id: 11,
    category: 'ritual',
    title: '저녁 예불',
    subtitle: '晩課 禮佛',
    desc: '하루를 마무리하는 저녁 예불. 오늘 하루의 감사와 참회를 담아.',
    duration: '약 40분',
    icon: '🌙',
    color: '#3949AB',
    bgColor: '#EEF0FB',
    url: YT('사찰 저녁예불'),
  },
  {
    id: 12,
    category: 'chant',
    title: '약사여래 염불',
    subtitle: '藥師如來',
    desc: '병과 고통을 치유하는 약사여래 부처님께 드리는 염불 기도.',
    duration: '약 1시간',
    icon: '💊',
    color: '#00796B',
    bgColor: '#E0F2F1',
    url: YT('약사여래 염불'),
  },
  {
    id: 13,
    category: 'sutra',
    title: '신묘장구대다라니',
    subtitle: '神妙章句大陀羅尼',
    desc: '관세음보살의 무한한 자비와 신통력을 담은 대다라니. 천수경의 핵심 진언.',
    duration: '약 20분',
    icon: '🔮',
    color: '#6A1B9A',
    bgColor: '#F3E5F5',
    url: YT('신묘장구대다라니 독송'),
  },
  {
    id: 14,
    category: 'sutra',
    title: '지장경',
    subtitle: '地藏經',
    desc: '지장보살본원경. 지장보살의 큰 원력과 공덕을 설한 경전. 조상천도와 업장소멸에 으뜸.',
    duration: '약 2시간',
    icon: '📖',
    color: '#4A5568',
    bgColor: '#EDF2F7',
    url: YT('지장경 독송'),
  },
]

export default function PrayerPage() {
  const [activeCategory, setActiveCategory] = useState('all')
  const [playingId, setPlayingId] = useState(null)
  const [favorites, setFavorites] = useState([])

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(FAVORITES_KEY)) || []
      setFavorites(saved)
    } catch (_) {}
  }, [])

  const toggleFavorite = (e, prayerId) => {
    e.stopPropagation()
    const updated = favorites.includes(prayerId)
      ? favorites.filter(id => id !== prayerId)
      : [...favorites, prayerId]
    setFavorites(updated)
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated))
  }

  const sortWithFavorites = (list) => {
    return [...list].sort((a, b) => {
      const aFav = favorites.includes(a.id)
      const bFav = favorites.includes(b.id)
      if (aFav && !bFav) return -1
      if (!aFav && bFav) return 1
      return 0
    })
  }

  const filtered = sortWithFavorites(
    activeCategory === 'all'
      ? PRAYERS
      : PRAYERS.filter(p => p.category === activeCategory)
  )

  const handlePlay = (prayer) => {
    setPlayingId(prayer.id)
    window.open(prayer.url, '_blank')
    setTimeout(() => setPlayingId(null), 1500)
  }

  return (
    <div className="prayer-page page-wrapper fade-in">
      <div className="prayer-header">
        <h1 className="prayer-header-title">
          <span>🙏</span> 기도 & 수행
        </h1>
        <p className="prayer-header-sub">마음을 모아 부처님과 함께하세요</p>
      </div>

      {/* 카테고리 필터 */}
      <div className="category-bar">
        {PRAYER_CATEGORIES.map(cat => (
          <button
            key={cat.id}
            className={`category-btn ${activeCategory === cat.id ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* 추천 배너 */}
      {activeCategory === 'all' && (
        <div className="prayer-banner" onClick={() => handlePlay(PRAYERS[2])}>
          <div className="banner-content">
            <div className="banner-badge">오늘의 추천</div>
            <h3 className="banner-title">관세음보살 염불</h3>
            <p className="banner-desc">자비로운 마음으로 하루를 시작하세요</p>
            <div className="banner-play-btn">
              <span>▶</span> 바로 듣기
            </div>
          </div>
          <div className="banner-icon">🌸</div>
        </div>
      )}

      {/* 즐겨찾기 있을 때 섹션 헤더 */}
      {favorites.length > 0 && activeCategory === 'all' && (
        <div className="favorites-header">
          <span>⭐ 즐겨찾기</span>
          <span className="favorites-count">{favorites.length}개</span>
        </div>
      )}

      {/* 기도 카드 목록 */}
      <div className="prayer-list">
        {filtered.map((prayer, idx) => {
          const isFav = favorites.includes(prayer.id)
          const prevFav = idx > 0 && favorites.includes(filtered[idx - 1].id)
          const showDivider = !isFav && prevFav && favorites.length > 0

          return (
            <div key={prayer.id}>
              {showDivider && (
                <div className="favorites-divider">
                  <span>전체 목록</span>
                </div>
              )}
              <div
                className={`prayer-card ${playingId === prayer.id ? 'playing' : ''} ${isFav ? 'favorited' : ''}`}
                style={{ '--card-color': prayer.color, '--card-bg': prayer.bgColor }}
                onClick={() => handlePlay(prayer)}
              >
                <div className="prayer-card-left">
                  <div className="prayer-icon-wrap" style={{ background: prayer.bgColor }}>
                    <span className="prayer-icon">{prayer.icon}</span>
                  </div>
                </div>
                <div className="prayer-card-body">
                  <div className="prayer-title-row">
                    <h3 className="prayer-title">{prayer.title}</h3>
                    <span className="prayer-subtitle">{prayer.subtitle}</span>
                  </div>
                  <p className="prayer-desc">{prayer.desc}</p>
                  <div className="prayer-meta">
                    <span className="prayer-duration">⏱ {prayer.duration}</span>
                  </div>
                </div>
                <div className="prayer-right">
                  <button
                    className={`fav-btn ${isFav ? 'active' : ''}`}
                    onClick={(e) => toggleFavorite(e, prayer.id)}
                  >
                    {isFav ? '★' : '☆'}
                  </button>
                  <div className="prayer-play">
                    {playingId === prayer.id ? (
                      <div className="playing-animation">
                        <span /><span /><span />
                      </div>
                    ) : (
                      <div className="play-btn">▶</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="prayer-footer">
        <p>☸ 나무아미타불 관세음보살 ☸</p>
      </div>
    </div>
  )
}
