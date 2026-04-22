import { useState, useRef } from 'react'
import './ProfilePage.css'

const LEVEL_TITLES = [
  { min: 1, max: 9, title: '입문 수행자', icon: '🌱' },
  { min: 10, max: 19, title: '초발심 보살', icon: '🌿' },
  { min: 20, max: 29, title: '정진 수행자', icon: '🌾' },
  { min: 30, max: 39, title: '신심 보살', icon: '🪷' },
  { min: 40, max: 49, title: '선근 행자', icon: '🌸' },
  { min: 50, max: 59, title: '복덕 거사', icon: '⭐' },
  { min: 60, max: 69, title: '지혜 보살', icon: '💫' },
  { min: 70, max: 79, title: '원력 보살', icon: '🌟' },
  { min: 80, max: 89, title: '대행 보살', icon: '✨' },
  { min: 90, max: 99, title: '불심 도반', icon: '🌕' },
  { min: 100, max: 100, title: '부처님 제자', icon: '☸️' },
]

// 레벨 10단위마다 출석 횟수 증가: Lv1-10: 3일, Lv11-20: 4일, ...Lv91-100: 12일
function getDaysPerLevel(level) {
  return 3 + Math.floor((level - 1) / 10)
}

function getLevelProgressInfo(totalDays) {
  let days = totalDays
  let level = 1
  while (level < 100) {
    const needed = getDaysPerLevel(level)
    if (days >= needed) {
      days -= needed
      level++
    } else {
      return { level, daysIntoLevel: days, daysNeeded: needed, percent: Math.round((days / needed) * 100) }
    }
  }
  return { level: 100, daysIntoLevel: 0, daysNeeded: 0, percent: 100 }
}

function getLevel(totalDays) {
  return getLevelProgressInfo(totalDays).level
}

function getLevelInfo(level) {
  const found = LEVEL_TITLES.find(l => level >= l.min && level <= l.max)
  return found || LEVEL_TITLES[0]
}

function getLevelProgress(totalDays) {
  return getLevelProgressInfo(totalDays).percent
}

function calcStreak(dates) {
  if (!dates.length) return 0
  const sorted = [...dates].sort().reverse()
  const today = new Date()
  let streak = 0
  let check = new Date(today)
  for (let i = 0; i < 365; i++) {
    const dateStr = check.toISOString().split('T')[0]
    if (sorted.includes(dateStr)) {
      streak++
      check.setDate(check.getDate() - 1)
    } else {
      if (i === 0) { check.setDate(check.getDate() - 1); continue }
      break
    }
  }
  return streak
}

function formatDate(dateStr) {
  if (!dateStr) return '-'
  const [y, m, d] = dateStr.split('-')
  return `${y}년 ${parseInt(m)}월 ${parseInt(d)}일`
}

export default function ProfilePage({ user, attendanceDates, onUpdateUser, onLogout }) {
  const [editingNickname, setEditingNickname] = useState(false)
  const [editingStatus, setEditingStatus] = useState(false)
  const [nickname, setNickname] = useState(user?.nickname || '')
  const [statusMessage, setStatusMessage] = useState(user?.statusMessage || '')
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)
  const fileInputRef = useRef(null)

  const totalDays = attendanceDates.length
  const streak = calcStreak(attendanceDates)
  const progressInfo = getLevelProgressInfo(totalDays)
  const level = progressInfo.level
  const levelInfo = getLevelInfo(level)
  const progress = progressInfo.percent
  const daysToNext = level < 100 ? progressInfo.daysNeeded - progressInfo.daysIntoLevel : 0

  const handleProfileImageClick = () => fileInputRef.current?.click()

  const handleImageChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      onUpdateUser({ ...user, profileImage: ev.target.result })
    }
    reader.readAsDataURL(file)
  }

  const handleNicknameSave = () => {
    if (!nickname.trim()) return
    onUpdateUser({ ...user, nickname: nickname.trim() })
    setEditingNickname(false)
  }

  const handleStatusSave = () => {
    onUpdateUser({ ...user, statusMessage: statusMessage.trim() })
    setEditingStatus(false)
  }

  return (
    <div className="profile-page page-wrapper fade-in">
      {/* 헤더 */}
      <div className="profile-header">
        <h1 className="profile-header-title">
          <span>👤</span> 나의 프로필
        </h1>
      </div>

      {/* 프로필 카드 */}
      <div className="profile-card-main card">
        {/* 프로필 사진 */}
        <div className="profile-image-section">
          <div className="profile-image-wrap" onClick={handleProfileImageClick}>
            {user?.profileImage ? (
              <img src={user.profileImage} alt="프로필" className="profile-image" />
            ) : (
              <div className="profile-image-default">
                <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" width="100" height="100">
                  <circle cx="50" cy="50" r="50" fill="#D4A855"/>
                  <circle cx="50" cy="38" r="18" fill="#FAF0DC"/>
                  <path d="M14 90 Q14 64 50 64 Q86 64 86 90" fill="#FAF0DC"/>
                </svg>
              </div>
            )}
            <div className="profile-image-overlay">
              <span>📷</span>
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            style={{ display: 'none' }}
          />
          <p className="profile-image-hint">사진을 눌러 변경</p>
        </div>

        {/* 닉네임 */}
        <div className="profile-field">
          {editingNickname ? (
            <div className="edit-row">
              <input
                className="edit-input"
                value={nickname}
                onChange={e => setNickname(e.target.value)}
                maxLength={12}
                autoFocus
                placeholder="닉네임 입력"
              />
              <button className="save-btn" onClick={handleNicknameSave}>저장</button>
              <button className="cancel-btn" onClick={() => { setEditingNickname(false); setNickname(user?.nickname || '') }}>취소</button>
            </div>
          ) : (
            <div className="field-row">
              <span className="field-value nickname">{user?.nickname || '보살님'}</span>
              <button className="edit-btn" onClick={() => setEditingNickname(true)}>✏️ 수정</button>
            </div>
          )}
        </div>

        {/* 상태 메세지 */}
        <div className="profile-field">
          <span className="field-label">상태 메세지</span>
          {editingStatus ? (
            <div className="edit-row">
              <input
                className="edit-input"
                value={statusMessage}
                onChange={e => setStatusMessage(e.target.value)}
                maxLength={40}
                autoFocus
                placeholder="상태 메세지 입력"
              />
              <button className="save-btn" onClick={handleStatusSave}>저장</button>
              <button className="cancel-btn" onClick={() => { setEditingStatus(false); setStatusMessage(user?.statusMessage || '') }}>취소</button>
            </div>
          ) : (
            <div className="field-row">
              <span className="field-value status">{user?.statusMessage || '상태 메세지를 입력하세요'}</span>
              <button className="edit-btn" onClick={() => setEditingStatus(true)}>✏️</button>
            </div>
          )}
        </div>
      </div>

      {/* 레벨 카드 */}
      <div className="level-card card">
        <div className="level-badge-row">
          <div className="level-badge">
            <span className="level-icon">{levelInfo.icon}</span>
            <div>
              <span className="level-num">Lv. {level}</span>
              <span className="level-title-text">{levelInfo.title}</span>
            </div>
          </div>
          {level < 100 && (
            <div className="level-next-hint">
              <span>다음 레벨까지</span>
              <strong>{daysToNext}일</strong>
            </div>
          )}
          {level >= 100 && (
            <div className="level-max-badge">✨ MAX ✨</div>
          )}
        </div>

        <div className="level-progress-section">
          <div className="level-progress-label">
            <span>Lv. {level}</span>
            {level < 100 && <span>Lv. {level + 1}</span>}
          </div>
          <div className="level-progress-bar-bg">
            <div
              className="level-progress-bar-fill"
              style={{ width: `${level >= 100 ? 100 : progress}%` }}
            />
            <div
              className="level-progress-glow"
              style={{ left: `${level >= 100 ? 100 : progress}%` }}
            />
          </div>
          <p className="level-progress-text">
            {level >= 100
              ? '최고 레벨 달성! 🎊'
              : `${totalDays % 3}/3일 (${progress}%)`
            }
          </p>
        </div>

        {/* 레벨 안내 */}
        <div className="level-guide">
          <p>매일 출석체크 시 레벨이 올라갑니다</p>
          <p>Lv.1~10: 3일, Lv.11~20: 4일, Lv.21~30: 5일... (최대 Lv.100)</p>
        </div>
      </div>

      {/* 출석 통계 */}
      <div className="stats-card card">
        <h3 className="stats-card-title">출석 통계</h3>
        <div className="stats-grid">
          <div className="stat-item">
            <span className="stat-item-icon">📅</span>
            <span className="stat-item-num">{totalDays}</span>
            <span className="stat-item-label">총 출석일</span>
          </div>
          <div className="stat-item highlight">
            <span className="stat-item-icon">🔥</span>
            <span className="stat-item-num">{streak}</span>
            <span className="stat-item-label">연속 출석</span>
          </div>
          <div className="stat-item">
            <span className="stat-item-icon">🏆</span>
            <span className="stat-item-num">{level}</span>
            <span className="stat-item-label">현재 레벨</span>
          </div>
        </div>

        <div className="attendance-info-list">
          <div className="info-row">
            <span className="info-label">🗓 출석 시작일</span>
            <span className="info-value">{formatDate(user?.startDate)}</span>
          </div>
          <div className="info-row">
            <span className="info-label">📆 오늘 날짜</span>
            <span className="info-value">{formatDate(new Date().toISOString().split('T')[0])}</span>
          </div>
          <div className="info-row">
            <span className="info-label">🔥 연속 출석</span>
            <span className="info-value highlight-text">{streak}일째 정진 중!</span>
          </div>
        </div>
      </div>

      {/* 레벨 칭호 목록 */}
      <div className="level-titles-card card">
        <h3 className="stats-card-title">수행 단계</h3>
        <div className="level-titles-list">
          {LEVEL_TITLES.map((lt) => {
            const achieved = level >= lt.min
            const current = level >= lt.min && level <= lt.max
            return (
              <div key={lt.min} className={`level-title-row ${achieved ? 'achieved' : ''} ${current ? 'current' : ''}`}>
                <span className="lt-icon">{lt.icon}</span>
                <span className="lt-range">Lv.{lt.min}{lt.max !== lt.min ? `~${lt.max}` : ''}</span>
                <span className="lt-name">{lt.title}</span>
                {current && <span className="lt-current-badge">현재</span>}
                {achieved && !current && <span className="lt-check">✓</span>}
              </div>
            )
          })}
        </div>
      </div>

      {/* 로그아웃 */}
      <div className="logout-section">
        {showLogoutConfirm ? (
          <div className="logout-confirm">
            <p>정말 로그아웃 하시겠습니까?</p>
            <div className="logout-btns">
              <button className="logout-confirm-btn" onClick={onLogout}>로그아웃</button>
              <button className="logout-cancel-btn" onClick={() => setShowLogoutConfirm(false)}>취소</button>
            </div>
          </div>
        ) : (
          <button className="logout-btn" onClick={() => setShowLogoutConfirm(true)}>
            로그아웃
          </button>
        )}
      </div>
    </div>
  )
}
