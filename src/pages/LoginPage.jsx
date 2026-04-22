import { useState } from 'react'
import './LoginPage.css'

export default function LoginPage({ onLogin, onSignup }) {
  const [mode, setMode] = useState('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')
  const [autoLogin, setAutoLogin] = useState(true)

  const resetForm = () => {
    setUsername('')
    setPassword('')
    setConfirmPassword('')
    setError('')
    setSuccessMsg('')
  }

  const switchMode = (newMode) => {
    setMode(newMode)
    resetForm()
  }

  const handleLogin = (e) => {
    e.preventDefault()
    setError('')
    if (!username.trim()) return setError('아이디를 입력해 주세요.')
    if (!password) return setError('비밀번호를 입력해 주세요.')

    setLoading(true)
    setTimeout(() => {
      const result = onLogin(username.trim(), password, autoLogin)
      if (!result.success) {
        setError(result.error)
        setLoading(false)
      }
    }, 500)
  }

  const handleSignup = (e) => {
    e.preventDefault()
    setError('')
    setSuccessMsg('')
    if (!username.trim()) return setError('아이디를 입력해 주세요.')
    if (username.trim().length < 2) return setError('아이디는 2자 이상이어야 합니다.')
    if (!password) return setError('비밀번호를 입력해 주세요.')
    if (password.length < 4) return setError('비밀번호는 4자 이상이어야 합니다.')
    if (password !== confirmPassword) return setError('비밀번호가 일치하지 않습니다.')

    setLoading(true)
    setTimeout(() => {
      const result = onSignup(username.trim(), password)
      if (!result.success) {
        setError(result.error)
        setLoading(false)
      }
    }, 600)
  }

  return (
    <div className="login-page">
      {/* 불상 사진 섹션 (누끼 효과) */}
      <div className="buddha-photo-section">
        <div className="buddha-photo-bg" />
        <img
          src="/buddha.png"
          alt="석굴암 본존불"
          className="buddha-photo"
        />
        <div className="buddha-photo-gradient" />
        <div className="buddha-title-overlay">
          <div className="dharma-wheel-spin">☸</div>
          <h1 className="app-title-overlay">불심 출석</h1>
          <p className="app-subtitle-overlay">매일 함께하는 기도와 수행</p>
        </div>
      </div>

      {/* 로그인 / 회원가입 폼 */}
      <div className="login-form-container">
        {/* 탭 전환 */}
        <div className="mode-tabs">
          <button
            className={`mode-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => switchMode('login')}
          >
            로그인
          </button>
          <button
            className={`mode-tab ${mode === 'signup' ? 'active' : ''}`}
            onClick={() => switchMode('signup')}
          >
            회원가입
          </button>
        </div>

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="auth-form">
            <div className="input-group">
              <label>아이디</label>
              <div className="input-wrapper">
                <span className="input-icon">👤</span>
                <input
                  type="text"
                  placeholder="아이디를 입력하세요"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  maxLength={20}
                  autoComplete="username"
                />
              </div>
            </div>
            <div className="input-group">
              <label>비밀번호</label>
              <div className="input-wrapper">
                <span className="input-icon">🔒</span>
                <input
                  type="password"
                  placeholder="비밀번호를 입력하세요"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  maxLength={30}
                  autoComplete="current-password"
                />
              </div>
            </div>

            {/* 자동 로그인 체크박스 */}
            <label className="auto-login-row">
              <div
                className={`auto-login-checkbox ${autoLogin ? 'checked' : ''}`}
                onClick={() => setAutoLogin(v => !v)}
              >
                {autoLogin && <span className="checkbox-check">✓</span>}
              </div>
              <span
                className="auto-login-label"
                onClick={() => setAutoLogin(v => !v)}
              >
                자동 로그인
              </span>
            </label>

            {error && <div className="error-message">⚠️ {error}</div>}

            <button type="submit" className={`auth-btn ${loading ? 'loading' : ''}`} disabled={loading}>
              {loading ? '···' : '🙏  로그인'}
            </button>

            <p className="switch-hint">
              아직 계정이 없으신가요?{' '}
              <button type="button" className="switch-link" onClick={() => switchMode('signup')}>
                회원가입
              </button>
            </p>
          </form>
        ) : (
          <form onSubmit={handleSignup} className="auth-form">
            <div className="input-group">
              <label>아이디</label>
              <div className="input-wrapper">
                <span className="input-icon">👤</span>
                <input
                  type="text"
                  placeholder="2~20자 아이디를 입력하세요"
                  value={username}
                  onChange={e => { setUsername(e.target.value); setError('') }}
                  maxLength={20}
                  autoComplete="username"
                />
              </div>
            </div>
            <div className="input-group">
              <label>비밀번호</label>
              <div className="input-wrapper">
                <span className="input-icon">🔒</span>
                <input
                  type="password"
                  placeholder="4자 이상 비밀번호"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  maxLength={30}
                  autoComplete="new-password"
                />
              </div>
            </div>
            <div className="input-group">
              <label>비밀번호 확인</label>
              <div className="input-wrapper">
                <span className="input-icon">✅</span>
                <input
                  type="password"
                  placeholder="비밀번호를 한번 더 입력하세요"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  maxLength={30}
                  autoComplete="new-password"
                />
              </div>
            </div>

            {error && <div className="error-message">⚠️ {error}</div>}
            {successMsg && <div className="success-message">✅ {successMsg}</div>}

            <button type="submit" className={`auth-btn ${loading ? 'loading' : ''}`} disabled={loading}>
              {loading ? '···' : '🌸  가입하기'}
            </button>

            <p className="switch-hint">
              이미 계정이 있으신가요?{' '}
              <button type="button" className="switch-link" onClick={() => switchMode('login')}>
                로그인
              </button>
            </p>
          </form>
        )}
      </div>

      <div className="login-footer">
        <p>나무아미타불 관세음보살 🙏</p>
      </div>
    </div>
  )
}
