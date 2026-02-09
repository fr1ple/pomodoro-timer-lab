import { useState, useEffect, useCallback } from 'react'
import './App.css'

const MODES = {
  POMODORO: { id: 'pomodoro', label: 'Помодоро', time: 25 * 60, color: '#ff6b6b' },
  SHORT_BREAK: { id: 'shortBreak', label: 'Короткий перерыв', time: 5 * 60, color: '#4ecdc4' },
  LONG_BREAK: { id: 'longBreak', label: 'Длинный перерыв', time: 15 * 60, color: '#45b7d1' }
}

function App() {
  const [currentMode, setCurrentMode] = useState('POMODORO')
  const [timeLeft, setTimeLeft] = useState(MODES.POMODORO.time)
  const [isRunning, setIsRunning] = useState(false)
  const [completedSessions, setCompletedSessions] = useState(0)

  const currentModeData = MODES[currentMode]

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const progress = ((MODES[currentMode].time - timeLeft) / MODES[currentMode].time) * 100

  const switchMode = useCallback((modeKey) => {
    setCurrentMode(modeKey)
    setTimeLeft(MODES[modeKey].time)
    setIsRunning(false)
  }, [])

  useEffect(() => {
    let interval = null

    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1)
      }, 1000)
    } else if (timeLeft === 0) {
      setIsRunning(false)
      if (currentMode === 'POMODORO') {
        setCompletedSessions(prev => prev + 1)
      }
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isRunning, timeLeft, currentMode])

  const toggleTimer = () => {
    setIsRunning(!isRunning)
  }

  const resetTimer = () => {
    setTimeLeft(MODES[currentMode].time)
    setIsRunning(false)
  }

  return (
    <div className="app" style={{ '--theme-color': currentModeData.color }}>
      <div className="timer-container">
        <h1 className="app-title">Таймер Помодоро</h1>
        
        <div className="mode-selector">
          {Object.entries(MODES).map(([key, mode]) => (
            <button
              key={key}
              className={`mode-btn ${currentMode === key ? 'active' : ''}`}
              onClick={() => switchMode(key)}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <div className="timer-display">
          <svg className="progress-ring" viewBox="0 0 120 120">
            <circle
              className="progress-ring-bg"
              cx="60"
              cy="60"
              r="54"
              fill="none"
              strokeWidth="4"
            />
            <circle
              className="progress-ring-fill"
              cx="60"
              cy="60"
              r="54"
              fill="none"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${339.292 * (progress / 100)} 339.292`}
              transform="rotate(-90 60 60)"
            />
          </svg>
          <div className="time-text">
            <span className="time-value">{formatTime(timeLeft)}</span>
            <span className="time-status">
              {timeLeft === MODES[currentMode].time ? 'Готов' : isRunning ? 'Работает' : 'Пауза'}
            </span>
          </div>
        </div>

        <div className="controls">
          <button className="control-btn primary" onClick={toggleTimer}>
            {isRunning ? (
              <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                <rect x="6" y="4" width="4" height="16" rx="1"/>
                <rect x="14" y="4" width="4" height="16" rx="1"/>
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                <path d="M8 5v14l11-7z"/>
              </svg>
            )}
            {isRunning ? 'Пауза' : 'Старт'}
          </button>
          <button className="control-btn secondary" onClick={resetTimer}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
              <path d="M3 3v5h5"/>
            </svg>
            Сброс
          </button>
        </div>

        <div className="stats">
          <div className="stat-item">
            <span className="stat-value">{completedSessions}</span>
            <span className="stat-label">Сессий</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{Math.floor(completedSessions * 25 / 60)}ч {completedSessions * 25 % 60}м</span>
            <span className="stat-label">Время фокуса</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
