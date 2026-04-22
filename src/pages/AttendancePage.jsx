import { useState, useEffect } from 'react'
import './AttendancePage.css'

const DAYS_KO = ['일', '월', '화', '수', '목', '금', '토']
const MONTHS_KO = ['1월', '2월', '3월', '4월', '5월', '6월',
  '7월', '8월', '9월', '10월', '11월', '12월']

const DongJaSVG = ({ size = 36 }) => (
  <svg
    viewBox="0 0 60 60"
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    className="dongja-svg"
  >
    {/* 후광 */}
    <circle cx="30" cy="26" r="22" fill="rgba(232,168,56,0.25)" />
    <circle cx="30" cy="26" r="19" fill="rgba(232,168,56,0.15)" />
    {/* 몸통 (가사) */}
    <path d="M12 52 Q14 38 16 34 L30 31 L44 34 Q46 38 48 52 Z" fill="#C17F24" />
    <path d="M16 34 Q23 29 30 28 Q37 29 44 34" fill="#E8A838" />
    {/* 목 */}
    <rect x="24" y="26" width="12" height="8" rx="4" fill="#FDDAAA" />
    {/* 얼굴 */}
    <circle cx="30" cy="20" r="13" fill="#FDDAAA" />
    {/* 귀 */}
    <ellipse cx="17" cy="20" rx="4" ry="5.5" fill="#FDDAAA" />
    <ellipse cx="43" cy="20" rx="4" ry="5.5" fill="#FDDAAA" />
    <path d="M17 17 Q15 20 17 23" stroke="#E0B880" strokeWidth="1" fill="none" />
    <path d="M43 17 Q45 20 43 23" stroke="#E0B880" strokeWidth="1" fill="none" />
    {/* 머리 (민머리 동자) */}
    <circle cx="30" cy="12" r="8" fill="#F0C878" />
    <ellipse cx="30" cy="9" rx="7" ry="5" fill="#D4A855" opacity="0.5" />
    {/* 눈 */}
    <ellipse cx="25.5" cy="20" rx="2.5" ry="2" fill="#3D2B1F" />
    <ellipse cx="34.5" cy="20" rx="2.5" ry="2" fill="#3D2B1F" />
    {/* 눈 하이라이트 */}
    <circle cx="26.5" cy="19" r="0.8" fill="white" />
    <circle cx="35.5" cy="19" r="0.8" fill="white" />
    {/* 볼터치 */}
    <circle cx="22" cy="23" r="3.5" fill="#FFB0B0" opacity="0.5" />
    <circle cx="38" cy="23" r="3.5" fill="#FFB0B0" opacity="0.5" />
    {/* 미소 */}
    <path d="M25 26 Q30 30 35 26" stroke="#C49060" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    {/* 합장하는 손 */}
    <path d="M18 42 Q22 38 26 40 Q30 41 30 41 Q30 41 34 40 Q38 38 42 42" 
          stroke="#FDDAAA" strokeWidth="5" strokeLinecap="round" fill="none" />
    <ellipse cx="30" cy="42" rx="6" ry="4" fill="#FDDAAA" />
  </svg>
)

export default function AttendancePage({ attendanceDates, onAttendance, user }) {
  const today = new Date()
  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())
  const [justChecked, setJustChecked] = useState(false)
  const [animatingDate, setAnimatingDate] = useState(null)

  const todayStr = today.toISOString().split('T')[0]
  const todayChecked = attendanceDates.includes(todayStr)

  const totalDays = attendanceDates.length
  const streak = calcStreak(attendanceDates)

  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate()
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay()

  const daysInMonth = getDaysInMonth(viewYear, viewMonth)
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth)

  const handlePrevMonth = () => {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11) }
    else setViewMonth(m => m - 1)
  }

  const handleNextMonth = () => {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0) }
    else setViewMonth(m => m + 1)
  }

  const handleAttendance = () => {
    if (todayChecked || justChecked) return
    onAttendance(todayStr)
    setJustChecked(true)
    setAnimatingDate(todayStr)
    setTimeout(() => setAnimatingDate(null), 700)
    const isCurrentMonth = viewYear === today.getFullYear() && viewMonth === today.getMonth()
    if (!isCurrentMonth) {
      setViewYear(today.getFullYear())
      setViewMonth(today.getMonth())
    }
  }

  const isCurrentMonth = viewYear === today.getFullYear() && viewMonth === today.getMonth()
  const isFutureMonth = viewYear > today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonth > today.getMonth())

  const isFutureDate = (day) => {
    const cellDate = new Date(viewYear, viewMonth, day)
    const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    return cellDate > todayDate
  }

  const cells = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  const getDateStr = (day) => {
    const mm = String(viewMonth + 1).padStart(2, '0')
    const dd = String(day).padStart(2, '0')
    return `${viewYear}-${mm}-${dd}`
  }

  return (
    <div className="attendance-page page-wrapper fade-in">
      {/* 헤더 */}
      <div className="attendance-header">
        <div className="greeting-row">
          <span className="greeting-dharma">☸</span>
          <div>
            <p className="greeting-text">안녕하세요, <strong>{user?.nickname || '보살님'}</strong>!</p>
            <p className="greeting-sub">오늘도 정진하세요 🙏</p>
          </div>
        </div>
        <div className="stats-row">
          <div className="stat-badge">
            <span className="stat-num">{totalDays}</span>
            <span className="stat-label">총 출석</span>
          </div>
          <div className="stat-divider" />
          <div className="stat-badge">
            <span className="stat-num">{streak}</span>
            <span className="stat-label">연속 출석</span>
          </div>
        </div>
      </div>

      {/* 달력 */}
      <div className="calendar-card card">
        <div className="calendar-nav">
          <button className="nav-arrow" onClick={handlePrevMonth}>‹</button>
          <h2 className="calendar-title">
            {viewYear}년 {MONTHS_KO[viewMonth]}
          </h2>
          <button
            className="nav-arrow"
            onClick={handleNextMonth}
          >›</button>
        </div>

        <div className="calendar-grid">
          {DAYS_KO.map((day, i) => (
            <div key={day} className={`day-header ${i === 0 ? 'sunday' : i === 6 ? 'saturday' : ''}`}>
              {day}
            </div>
          ))}

          {cells.map((day, idx) => {
            if (!day) return <div key={`empty-${idx}`} className="calendar-cell empty" />
            const dateStr = getDateStr(day)
            const isAttended = attendanceDates.includes(dateStr)
            const isToday = isCurrentMonth && day === today.getDate()
            const isAnimating = animatingDate === dateStr
            const dayOfWeek = (firstDay + day - 1) % 7
            const isSunday = dayOfWeek === 0
            const isSaturday = dayOfWeek === 6
            const future = isFutureDate(day)

            return (
              <div
                key={dateStr}
                className={`calendar-cell
                  ${isToday ? 'today' : ''}
                  ${isAttended ? 'attended' : ''}
                  ${future ? 'future-date' : ''}
                  ${isSunday ? 'sunday' : ''}
                  ${isSaturday ? 'saturday' : ''}
                `.trim()}
              >
                <span className="cell-date">{day}</span>
                {isAttended && (
                  <div className={`dongja-sticker ${isAnimating ? 'stamp-in' : ''}`}>
                    <DongJaSVG size={isToday ? 38 : 34} />
                  </div>
                )}
                {isToday && !isAttended && (
                  <div className="today-dot" />
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* 출석 체크 버튼 */}
      <div className="attendance-btn-section">
        {todayChecked || justChecked ? (
          <div className="checked-message">
            <DongJaSVG size={48} />
            <div className="checked-text">
              <strong>오늘 출석 완료! 🎉</strong>
              <p>부처님께서 함께하십니다</p>
            </div>
          </div>
        ) : (
          <button className="check-btn" onClick={handleAttendance}>
            <span className="check-btn-icon">🙏</span>
            <span className="check-btn-text">오늘 출석체크</span>
          </button>
        )}
      </div>

      {/* 이번달 출석 정보 */}
      <div className="month-summary card">
        <p className="month-summary-title">이번 달 출석 현황</p>
        <div className="month-bar-row">
          <span className="month-bar-label">
            {getMonthAttendCount(attendanceDates, viewYear, viewMonth)}일 / {daysInMonth}일
          </span>
          <div className="month-bar-bg">
            <div
              className="month-bar-fill"
              style={{
                width: `${(getMonthAttendCount(attendanceDates, viewYear, viewMonth) / daysInMonth) * 100}%`
              }}
            />
          </div>
        </div>
      </div>

      {/* 전등사TV 링크 */}
      <div className="jeondeungsa-link-section">
        <a
          href="https://www.youtube.com/@jeondeungsa1"
          target="_blank"
          rel="noopener noreferrer"
          className="jeondeungsa-link"
        >
          <span className="jeondeungsa-yt-icon">▶</span>
          <span>전등사TV</span>
          <span className="jeondeungsa-arrow">→</span>
        </a>
      </div>
    </div>
  )
}

function getMonthAttendCount(dates, year, month) {
  const prefix = `${year}-${String(month + 1).padStart(2, '0')}-`
  return dates.filter(d => d.startsWith(prefix)).length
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
      if (i === 0) {
        check.setDate(check.getDate() - 1)
        continue
      }
      break
    }
  }
  return streak
}
