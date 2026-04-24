import { useState, useEffect, useRef } from 'react'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
} from 'firebase/auth'
import {
  doc, setDoc, getDoc, updateDoc, arrayUnion,
} from 'firebase/firestore'
import { auth, db } from './firebase'
import LoginPage from './pages/LoginPage'
import AttendancePage from './pages/AttendancePage'
import PrayerPage from './pages/PrayerPage'
import ProfilePage from './pages/ProfilePage'
import NavBar from './components/NavBar'
import './App.css'

// Firebase Auth용 내부 이메일 변환 (한글 포함 모든 문자 지원)
const toEmail = (username) => {
  const encoded = btoa(unescape(encodeURIComponent(username)))
    .replace(/[+/=]/g, '')
    .substring(0, 40)
  return `${encoded}@buddhismapp.com`
}

export default function App() {
  const [user, setUser] = useState(null)
  const [currentTab, setCurrentTab] = useState('attendance')
  const [attendanceDates, setAttendanceDates] = useState([])
  const [loading, setLoading] = useState(true)
  const pageContentRef = useRef(null)

  useEffect(() => {
    // 안전장치: Firebase가 3초 안에 응답 없으면 강제로 로그인 화면 표시
    const timeout = setTimeout(() => setLoading(false), 3000)

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      clearTimeout(timeout)
      if (firebaseUser) {
        // Auth 확인 즉시 로딩 해제 (Firestore 데이터는 백그라운드 로드)
        const profileImage = localStorage.getItem(`profileImg_${firebaseUser.uid}`) || null
        setUser({ uid: firebaseUser.uid, nickname: firebaseUser.uid, profileImage })
        setLoading(false)
        // Firestore에서 상세 데이터 비동기 로드
        try {
          const [userDoc, attendDoc] = await Promise.all([
            getDoc(doc(db, 'users', firebaseUser.uid)),
            getDoc(doc(db, 'attendance', firebaseUser.uid)),
          ])
          if (userDoc.exists()) {
            setUser({ ...userDoc.data(), uid: firebaseUser.uid, profileImage })
          }
          setAttendanceDates(attendDoc.exists() ? (attendDoc.data().dates || []) : [])
        } catch (_) {}
      } else {
        setUser(null)
        setAttendanceDates([])
        setLoading(false)
      }
    })
    return () => {
      clearTimeout(timeout)
      unsubscribe()
    }
  }, [])

  const handleSignup = async (username, password) => {
    try {
      const usernameDoc = await withTimeout(getDoc(doc(db, 'usernames', username.toLowerCase())))
      if (usernameDoc.exists()) {
        return { success: false, error: '이미 사용 중인 아이디입니다.' }
      }

      const today = new Date().toISOString().split('T')[0]
      const { user: firebaseUser } = await withTimeout(
        createUserWithEmailAndPassword(auth, toEmail(username), password)
      )

      const userProfile = {
        username,
        nickname: username,
        statusMessage: '오늘도 부처님 가르침을 따릅니다 🙏',
        startDate: today,
      }

      await withTimeout(Promise.all([
        setDoc(doc(db, 'users', firebaseUser.uid), userProfile),
        setDoc(doc(db, 'usernames', username.toLowerCase()), { uid: firebaseUser.uid, username }),
        setDoc(doc(db, 'attendance', firebaseUser.uid), { dates: [] }),
      ]))

      return { success: true }
    } catch (error) {
      if (error.code === 'timeout') {
        return { success: false, error: '네트워크가 느립니다. 인터넷 연결을 확인 후 다시 시도해 주세요.' }
      }
      if (error.code === 'auth/email-already-in-use') {
        return { success: false, error: '이미 사용 중인 아이디입니다.' }
      }
      if (error.code === 'auth/network-request-failed') {
        return { success: false, error: '네트워크 오류입니다. 인터넷 연결을 확인해 주세요.' }
      }
      return { success: false, error: `오류: ${error.code || error.message}` }
    }
  }

  const withTimeout = (promise, ms = 10000) =>
    Promise.race([
      promise,
      new Promise((_, reject) => setTimeout(() => reject({ code: 'timeout' }), ms)),
    ])

  const handleLogin = async (username, password, autoLogin = false) => {
    try {
      await withTimeout(signInWithEmailAndPassword(auth, toEmail(username), password))
      return { success: true }
    } catch (error) {
      if (error.code === 'timeout') {
        return { success: false, error: '네트워크가 느립니다. 인터넷 연결을 확인 후 다시 시도해 주세요.' }
      }
      if (
        error.code === 'auth/user-not-found' ||
        error.code === 'auth/wrong-password' ||
        error.code === 'auth/invalid-credential'
      ) {
        return { success: false, error: '아이디 또는 비밀번호가 올바르지 않습니다.' }
      }
      return { success: false, error: '로그인 중 오류가 발생했습니다. 다시 시도해 주세요.' }
    }
  }

  const handleAttendance = async (date) => {
    if (!user || attendanceDates.includes(date)) return
    const newDates = [...attendanceDates, date]
    setAttendanceDates(newDates)
    try {
      await updateDoc(doc(db, 'attendance', user.uid), { dates: arrayUnion(date) })
    } catch (_) {}
  }

  const updateUser = async (updatedUser) => {
    const { profileImage, uid, ...firestoreData } = updatedUser
    setUser(updatedUser)
    // 프로필 이미지(base64)는 localStorage에 저장 (Firestore 1MB 제한 때문)
    if (profileImage !== undefined) {
      if (profileImage) {
        localStorage.setItem(`profileImg_${uid}`, profileImage)
      } else {
        localStorage.removeItem(`profileImg_${uid}`)
      }
    }
    try {
      await updateDoc(doc(db, 'users', uid), firestoreData)
    } catch (_) {}
  }

  const handleLogout = async () => {
    try { await signOut(auth) } catch (_) {}
    setCurrentTab('attendance')
  }

  const handleTabChange = (tab) => {
    setCurrentTab(tab)
    // 탭 전환 시 맨 위로 스크롤
    if (pageContentRef.current) {
      pageContentRef.current.scrollTo({ top: 0, behavior: 'smooth' })
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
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
        paddingTop: 'max(env(safe-area-inset-top), 60px)',
        paddingBottom: 'env(safe-area-inset-bottom)',
        boxSizing: 'border-box',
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
          <div style={{ fontSize: '28px', fontWeight: '900', color: '#C17F24', letterSpacing: '5px', marginBottom: '8px' }}>
            불심 출석
          </div>
          <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
            {[0, 1, 2].map(i => (
              <div key={i} style={{
                width: '8px', height: '8px', borderRadius: '50%', background: '#C17F24',
                animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`,
              }} />
            ))}
          </div>
        </div>
        <style>{`@keyframes pulse { 0%,100%{opacity:.3;transform:scale(.8)} 50%{opacity:1;transform:scale(1.2)} }`}</style>
      </div>
    )
  }

  if (!user) {
    return <LoginPage onLogin={handleLogin} onSignup={handleSignup} />
  }

  return (
    <div className="app-container">
      <div className="page-content" ref={pageContentRef}>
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
      <NavBar currentTab={currentTab} onTabChange={handleTabChange} />
    </div>
  )
}
