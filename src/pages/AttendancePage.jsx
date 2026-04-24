import { useState, useEffect } from 'react'
import './AttendancePage.css'

const DAYS_KO = ['일', '월', '화', '수', '목', '금', '토']
const MONTHS_KO = ['1월', '2월', '3월', '4월', '5월', '6월',
  '7월', '8월', '9월', '10월', '11월', '12월']

const DongJaSVG = ({ size = 36 }) => (
  <img
    src="/dongja.png"
    alt="동자승"
    width={size}
    height={size}
    style={{ objectFit: 'contain' }}
    className="dongja-svg"
  />
)

// 로컬 자정(00:00) 기준 날짜 문자열 반환
const getLocalDateStr = () => {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export default function AttendancePage({ attendanceDates, onAttendance, user }) {
  const today = new Date()
  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())
  const [justChecked, setJustChecked] = useState(false)
  const [animatingDate, setAnimatingDate] = useState(null)

  const todayStr = getLocalDateStr()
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
            <p className="greeting-text">관세음보살, <strong>{user?.nickname || '보살님'}</strong>님!</p>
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
  let streak = 0
  const check = new Date()
  check.setHours(0, 0, 0, 0) // 로컬 자정 기준

  for (let i = 0; i < 365; i++) {
    const y = check.getFullYear()
    const m = String(check.getMonth() + 1).padStart(2, '0')
    const d = String(check.getDate()).padStart(2, '0')
    const dateStr = `${y}-${m}-${d}`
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
