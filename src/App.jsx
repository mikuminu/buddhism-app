import { useState, useEffect } from 'react'
import LoginPage from './pages/LoginPage'
import AttendancePage from './pages/AttendancePage'
import PrayerPage from './pages/PrayerPage'
import ProfilePage from './pages/ProfilePage'
import NavBar from './components/NavBar'
import './App.css'

const DB_KEY = 'buddhism_users_db'
const SESSION_KEY = 'buddhism_session'
const AUTO_LOGIN_KEY = 'buddhism_auto_login'

const getAttendanceKey = (username) => `buddhism_attendance_${username}`

function getUsersDB() {
  try { return JSON.parse(localStorage.getItem(DB_KEY)) || [] } catch { return [] }
}

function saveUsersDB(users) {
  localStorage.setItem(DB_KEY, JSON.stringify(users))
}

export default function App() {
  const [user, setUser] = useState(null)
  const [currentTab, setCurrentTab] = useState('attendance')
  const [attendanceDates, setAttendanceDates] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    try {
      // 자동 로그인 여부 확인
      const isAutoLogin = localStorage.getItem(AUTO_LOGIN_KEY) === 'true'
      const storage = isAutoLogin ? localStorage : sessionStorage
      const session = JSON.parse(storage.getItem(SESSION_KEY))
      if (session?.username) {
        setUser(session)
        const dates = JSON.parse(localStorage.getItem(getAttendanceKey(session.username))) || []
        setAttendanceDates(dates)
      }
    } catch (_) {}
    setLoading(false)
  }, [])

  const handleSignup = (username, password) => {
    const users = getUsersDB()
    const exists = users.some(u => u.username.toLowerCase() === username.toLowerCase())
    if (exists) return { success: false, error: '이미 사용 중인 아이디입니다.' }

    const today = new Date().toISOString().split('T')[0]
    users.push({ username, password })
    saveUsersDB(users)

    const newUser = {
      username,
      nickname: username,
      statusMessage: '오늘도 부처님 가르침을 따릅니다 🙏',
      profileImage: null,
      startDate: today,
    }
    localStorage.setItem(SESSION_KEY, JSON.stringify(newUser))
    localStorage.setItem(getAttendanceKey(username), JSON.stringify([]))
    setUser(newUser)
    setAttendanceDates([])
    setCurrentTab('attendance')
    return { success: true }
  }

  const handleLogin = (username, password, autoLogin = false) => {
    const users = getUsersDB()
    const found = users.find(u => u.username.toLowerCase() === username.toLowerCase())
    if (!found) return { success: false, error: '아이디가 존재하지 않습니다.' }
    if (found.password !== password) return { success: false, error: '비밀번호가 올바르지 않습니다.' }

    const today = new Date().toISOString().split('T')[0]
    // 기존 세션에서 프로필 정보 복원 시도
    const existingSession = (() => {
      try { return JSON.parse(localStorage.getItem(SESSION_KEY)) || JSON.parse(sessionStorage.getItem(SESSION_KEY)) } catch { return null }
    })()

    const userSession = existingSession?.username === found.username
      ? existingSession
      : {
          username: found.username,
          nickname: found.username,
          statusMessage: '오늘도 부처님 가르침을 따릅니다 🙏',
          profileImage: null,
          startDate: today,
        }

    // 자동 로그인 여부에 따라 저장소 선택
    localStorage.setItem(AUTO_LOGIN_KEY, String(autoLogin))
    if (autoLogin) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(userSession))
      sessionStorage.removeItem(SESSION_KEY)
    } else {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(userSession))
      localStorage.removeItem(SESSION_KEY)
    }

    const dates = JSON.parse(localStorage.getItem(getAttendanceKey(found.username))) || []
    setUser(userSession)
    setAttendanceDates(dates)
    setCurrentTab('attendance')
    return { success: true }
  }

  const handleAttendance = (date) => {
    if (!user || attendanceDates.includes(date)) return
    const newDates = [...attendanceDates, date]
    setAttendanceDates(newDates)
    localStorage.setItem(getAttendanceKey(user.username), JSON.stringify(newDates))
  }

  const updateUser = (updatedUser) => {
    setUser(updatedUser)
    const isAutoLogin = localStorage.getItem(AUTO_LOGIN_KEY) === 'true'
    if (isAutoLogin) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(updatedUser))
    } else {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(updatedUser))
    }
  }

  const handleLogout = () => {
    localStorage.removeItem(SESSION_KEY)
    localStorage.removeItem(AUTO_LOGIN_KEY)
    sessionStorage.removeItem(SESSION_KEY)
    setUser(null)
    setAttendanceDates([])
    setCurrentTab('attendance')
  }

  // 자동 로그인 확인 중: 스플래시 화면
  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #1a1108 0%, #2e1f0a 50%, #FDF8EE 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '20px',
      }}>
        <img
          src="/buddha.png"
          alt="불상"
          style={{
            width: '220px',
            height: '220px',
            objectFit: 'cover',
            objectPosition: 'center 15%',
            mixBlendMode: 'screen',
            filter: 'brightness(1.35) contrast(1.4) saturate(0.75)',
          }}
        />
        <div style={{ textAlign: 'center' }}>
          <div style={{
            fontSize: '28px',
            fontWeight: '900',
            color: '#C17F24',
            letterSpacing: '5px',
            marginBottom: '8px',
          }}>불심 출석</div>
          <div style={{
            display: 'flex',
            gap: '6px',
            justifyContent: 'center',
          }}>
            {[0, 1, 2].map(i => (
              <div key={i} style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: '#C17F24',
                animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`,
              }} />
            ))}
          </div>
        </div>
        <style>{`
          @keyframes pulse {
            0%, 100% { opacity: 0.3; transform: scale(0.8); }
            50% { opacity: 1; transform: scale(1.2); }
          }
        `}</style>
      </div>
    )
  }

  if (!user) {
    return <LoginPage onLogin={handleLogin} onSignup={handleSignup} />
  }

  return (
    <div className="app-container">
      <div className="page-content">
        {currentTab === 'attendance' && (
          <AttendancePage
            attendanceDates={attendanceDates}
            onAttendance={handleAttendance}
            user={user}
          />
        )}
        {currentTab === 'prayer' && <PrayerPage />}
        {currentTab === 'profile' && (
          <ProfilePage
            user={user}
            attendanceDates={attendanceDates}
            onUpdateUser={updateUser}
            onLogout={handleLogout}
          />
        )}
      </div>
      <NavBar currentTab={currentTab} onTabChange={setCurrentTab} />
    </div>
  )
}
