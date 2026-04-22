import './NavBar.css'

const NAV_ITEMS = [
  {
    id: 'prayer',
    label: '기도',
    icon: (active) => (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M12 2C12 2 6 6 6 12C6 15.31 7.84 18.17 10.5 19.64V22H13.5V19.64C16.16 18.17 18 15.31 18 12C18 6 12 2 12 2Z"
          fill={active ? 'var(--primary)' : 'none'}
          stroke={active ? 'var(--primary-dark)' : 'var(--text-light)'}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="11" r="2" fill={active ? 'var(--white)' : 'var(--text-light)'} />
        <path d="M10.5 22H13.5" stroke={active ? 'var(--primary-dark)' : 'var(--text-light)'} strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    emoji: '🙏',
  },
  {
    id: 'attendance',
    label: '출석체크',
    icon: (active) => (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect
          x="3" y="4" width="18" height="18" rx="3"
          fill={active ? 'var(--primary)' : 'none'}
          stroke={active ? 'var(--primary-dark)' : 'var(--text-light)'}
          strokeWidth="1.5"
        />
        <path d="M3 9H21" stroke={active ? 'var(--white)' : 'var(--text-light)'} strokeWidth="1.5" />
        <path d="M8 2V6M16 2V6" stroke={active ? 'var(--primary-dark)' : 'var(--text-light)'} strokeWidth="1.5" strokeLinecap="round" />
        <path d="M8 14L11 17L16 12" stroke={active ? 'var(--white)' : 'var(--text-light)'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    emoji: '📅',
  },
  {
    id: 'profile',
    label: '프로필',
    icon: (active) => (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle
          cx="12" cy="8" r="4"
          fill={active ? 'var(--primary)' : 'none'}
          stroke={active ? 'var(--primary-dark)' : 'var(--text-light)'}
          strokeWidth="1.5"
        />
        <path
          d="M4 20C4 17.24 7.58 15 12 15C16.42 15 20 17.24 20 20"
          fill={active ? 'var(--primary)' : 'none'}
          stroke={active ? 'var(--primary-dark)' : 'var(--text-light)'}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
    emoji: '👤',
  },
]

export default function NavBar({ currentTab, onTabChange }) {
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {NAV_ITEMS.map((item) => {
          const active = currentTab === item.id
          return (
            <button
              key={item.id}
              className={`nav-item ${active ? 'active' : ''}`}
              onClick={() => onTabChange(item.id)}
            >
              <div className="nav-icon-wrap">
                {item.icon(active)}
              </div>
              <span className="nav-label">{item.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
