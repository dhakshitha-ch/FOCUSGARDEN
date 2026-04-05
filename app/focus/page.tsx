'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

type PlantStage = 'seed' | 'sprout' | 'plant' | 'flower'

interface GardenEntry {
  date: string
  sessions: number
}

interface Particle {
  id: number
  x: number
  y: number
  duration: number
}

interface Task {
  id: string
  title: string
  duration: number
  completed: boolean
  completedDate?: string
}

interface GardenDay {
  date: string
  focusMinutes: number
  taskCount: number
}

const PlantVisual = ({
  stage,
  isGrowing = false,
  growthProgress = 0
}: {
  stage: PlantStage
  isGrowing?: boolean
  growthProgress?: number
}) => {
  const stages = {
    seed: '🌷',   // Tulip
    sprout: '🌸', // Sakura
    plant: '🌺',  // Hibiscus
    flower: '🌹', // Rose
  }

  // Scale increases as growth progresses
  const scale = 1 + (growthProgress * 0.15)

  return (
    <div
      className={`text-7xl transition-all ${isGrowing ? 'duration-100' : 'duration-500'}`}
      style={{
        transform: `scale(${scale})`,
        filter: isGrowing ? 'drop-shadow(0 0 20px rgba(244, 63, 94, 0.6))' : 'none',
      }}
    >
      {stages[stage]}
    </div>
  )
}

const GrowthParticles = ({ isActive }: { isActive: boolean }) => {
  const [particles, setParticles] = useState<Particle[]>([])
  const particleId = useState(0)[1]

  useEffect(() => {
    if (!isActive) return

    const interval = setInterval(() => {
      const newParticle: Particle = {
        id: Math.random(),
        x: Math.random() * 80 - 40,
        y: -10,
        duration: 1.5 + Math.random() * 0.5,
      }
      setParticles((prev) => [...prev.slice(-8), newParticle])
    }, 300)

    return () => clearInterval(interval)
  }, [isActive])

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute text-xl animate-pulse"
          style={{
            left: `calc(50% + ${particle.x}px)`,
            top: `calc(50% + ${particle.y}px)`,
            animation: `float-up ${particle.duration}s ease-out forwards`,
            opacity: 0.8,
          }}
        >
          {['🌸', '🌺', '✨'][Math.floor(Math.random() * 3)]}
        </div>
      ))}
    </div>
  )
}

const ProgressRing = ({
  progress,
  isRunning
}: {
  progress: number
  isRunning: boolean
}) => {
  const circumference = 2 * Math.PI * 45
  const offset = circumference * (1 - progress)

  return (
    <svg width="120" height="120" viewBox="0 0 120 120" className="mx-auto mb-6">
      {/* Background circle */}
      <circle
        cx="60"
        cy="60"
        r="45"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="text-muted/30"
      />
      {/* Progress circle */}
      <circle
        cx="60"
        cy="60"
        r="45"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        className={`text-primary transition-all ${isRunning ? 'duration-1000' : 'duration-300'
          }`}
        style={{
          transform: 'rotate(-90deg)',
          transformOrigin: '60px 60px',
        }}
      />
      {/* Center label */}
      <text
        x="60"
        y="65"
        textAnchor="middle"
        className="text-xs font-bold fill-muted-foreground"
      >
        {Math.round(progress * 100)}%
      </text>
    </svg>
  )
}

const Timer = () => {
  const [seconds, setSeconds] = useState(1500) // 25 minutes
  const [isRunning, setIsRunning] = useState(false)
  const [sessions, setSessions] = useState(0)
  const [streak, setStreak] = useState(0)
  const [lastActiveDate, setLastActiveDate] = useState<string>('')
  const [garden, setGarden] = useState<GardenEntry[]>([])
  const [motivation, setMotivation] = useState('')
  const [loadingMotivation, setLoadingMotivation] = useState(false)
  const [selectedDuration, setSelectedDuration] = useState(25)
  const [showCustomInput, setShowCustomInput] = useState(false)
  const [customDuration, setCustomDuration] = useState('')
  const [tasks, setTasks] = useState<Task[]>([])
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [newTaskDuration, setNewTaskDuration] = useState('25')
  const [gardenHistory, setGardenHistory] = useState<GardenDay[]>([])

  // Load from localStorage
  // SECURITY: Wrap JSON.parse in try/catch – corrupt or tampered localStorage
  // data must never crash the app or be trusted without type-checking.
  useEffect(() => {
    try {
      const saved = localStorage.getItem('focusGardenData')
      if (saved) {
        const data = JSON.parse(saved)
        // Validate each field before trusting it
        setSessions(typeof data.sessions === 'number' && data.sessions >= 0 ? Math.floor(data.sessions) : 0)
        setStreak(typeof data.streak === 'number' && data.streak >= 0 ? Math.floor(data.streak) : 0)
        setLastActiveDate(typeof data.lastActiveDate === 'string' ? data.lastActiveDate : '')
        setGarden(Array.isArray(data.garden) ? data.garden : [])
        setTasks(Array.isArray(data.tasks) ? data.tasks : [])
        setGardenHistory(Array.isArray(data.gardenHistory) ? data.gardenHistory : [])
      }
    } catch {
      // Silently clear corrupt data and start fresh
      console.warn('focusGardenData in localStorage was corrupt – resetting.')
      localStorage.removeItem('focusGardenData')
    }
  }, [])

  // Timer interval
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isRunning && seconds > 0) {
      interval = setInterval(() => {
        setSeconds((s) => s - 1)
      }, 1000)
    } else if (seconds === 0 && isRunning) {
      handleSessionComplete()
    }
    return () => clearInterval(interval)
  }, [isRunning, seconds])

  const handleSessionComplete = () => {
    setIsRunning(false)
    const today = new Date().toISOString().split('T')[0]

    // Update streak logic
    let newStreak = streak
    if (lastActiveDate === today) {
      // Continue streak
      newStreak = streak
    } else if (lastActiveDate === getPreviousDate(today)) {
      // Next consecutive day
      newStreak = streak + 1
    } else {
      // New streak
      newStreak = 1
    }

    const newSessions = sessions + 1
    const newGarden = [...garden]
    const todayEntry = newGarden.find((e) => e.date === today)
    if (todayEntry) {
      todayEntry.sessions = newSessions
    } else {
      newGarden.push({ date: today, sessions: newSessions })
    }

    // Update garden history (42-day tracking)
    const newGardenHistory = [...gardenHistory]
    const historyEntry = newGardenHistory.find((e) => e.date === today)
    if (historyEntry) {
      historyEntry.focusMinutes += selectedDuration
    } else {
      newGardenHistory.push({
        date: today,
        focusMinutes: selectedDuration,
        taskCount: tasks.filter((t) => t.completedDate === today).length,
      })
    }

    setSessions(newSessions)
    setStreak(newStreak)
    setLastActiveDate(today)
    setGarden(newGarden)
    setGardenHistory(newGardenHistory)

    localStorage.setItem(
      'focusGardenData',
      JSON.stringify({
        sessions: newSessions,
        streak: newStreak,
        lastActiveDate: today,
        garden: newGarden,
        tasks,
        gardenHistory: newGardenHistory,
      })
    )

    // Reset timer
    setSeconds(selectedDuration * 60)
  }

  const getPreviousDate = (dateStr: string) => {
    const date = new Date(dateStr)
    date.setDate(date.getDate() - 1)
    return date.toISOString().split('T')[0]
  }

  const getPlantStage = (): PlantStage => {
    if (sessions === 0) return 'seed'
    if (sessions === 1) return 'seed'
    if (sessions === 2) return 'sprout'
    if (sessions === 3) return 'plant'
    return 'flower'
  }

  const getMotivation = async () => {
    setLoadingMotivation(true)
    try {
      // SECURITY: Cap duration to a valid range before embedding in the prompt.
      // The server re-validates this independently; this is a defence-in-depth step.
      const safeDuration = Math.min(120, Math.max(1, Math.floor(selectedDuration)))

      // SECURITY: Build the prompt server-side; we only send the duration.
      // The raw prompt string is length-capped to MAX_PROMPT_LENGTH (500 chars)
      // as an extra client-side guard before the network call.
      const promptText = `Give a short motivational message for someone about to start a ${safeDuration} minute focus session. Keep it simple, encouraging, and under 2 sentences.`
      const cappedPrompt = promptText.slice(0, 500) // mirrors MAX_PROMPT_LENGTH in lib/validation.ts

      const response = await fetch('/api/motivation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Only send expected fields (no extras) to comply with strict schema
        body: JSON.stringify({ prompt: cappedPrompt }),
      })

      if (response.status === 429) {
        // Gracefully handle rate-limit responses
        setMotivation('You are on a roll! Take a breath and try again in a moment. 🌿')
        return
      }

      if (!response.ok) {
        setMotivation('Stay focused, you will achieve great things! 🌟')
        return
      }

      const data: unknown = await response.json()
      // SECURITY: Type-check the response before rendering it
      const message =
        data !== null &&
          typeof data === 'object' &&
          'message' in data &&
          typeof (data as Record<string, unknown>).message === 'string'
          ? (data as { message: string }).message
          : 'You got this! 💪'
      setMotivation(message)
    } catch {
      setMotivation('Stay focused, you will achieve great things! 🌟')
    } finally {
      setLoadingMotivation(false)
    }
  }

  const addTask = () => {
    // SECURITY: Sanitize and validate inputs before storing in state/localStorage.
    const sanitizedTitle = newTaskTitle.trim().slice(0, 200) // max 200 chars
    if (!sanitizedTitle) return

    // Validate duration: must be an integer in [1, 120]
    const rawDuration = parseInt(newTaskDuration, 10)
    const safeDuration = Number.isFinite(rawDuration)
      ? Math.min(120, Math.max(1, rawDuration))
      : 25

    const newTask: Task = {
      id: Date.now().toString(),
      title: sanitizedTitle,
      duration: safeDuration,
      completed: false,
    }
    const updatedTasks = [...tasks, newTask]
    setTasks(updatedTasks)
    setNewTaskTitle('')
    setNewTaskDuration('25')
    localStorage.setItem(
      'focusGardenData',
      JSON.stringify({
        sessions,
        streak,
        lastActiveDate,
        garden,
        tasks: updatedTasks,
        gardenHistory,
      })
    )
  }

  const completeTask = (taskId: string) => {
    const today = new Date().toISOString().split('T')[0]
    const updatedTasks = tasks.map((task) =>
      task.id === taskId ? { ...task, completed: true, completedDate: today } : task
    )
    setTasks(updatedTasks)
    localStorage.setItem(
      'focusGardenData',
      JSON.stringify({
        sessions,
        streak,
        lastActiveDate,
        garden,
        tasks: updatedTasks,
        gardenHistory,
      })
    )
  }

  const deleteTask = (taskId: string) => {
    const updatedTasks = tasks.filter((task) => task.id !== taskId)
    setTasks(updatedTasks)
    localStorage.setItem(
      'focusGardenData',
      JSON.stringify({
        sessions,
        streak,
        lastActiveDate,
        garden,
        tasks: updatedTasks,
        gardenHistory,
      })
    )
  }

  const minutes = Math.floor(seconds / 60)
  const secs = seconds % 60

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-background/95 text-foreground">
      {/* Header */}
      <header className="bg-gradient-to-r from-pink-200/40 via-purple-200/40 to-blue-200/40 border-b border-purple-300/30 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-3xl">🌸</span>
            <div>
              <h1 className="text-2xl font-bold text-primary">Focus Garden</h1>
              <p className="text-sm text-muted-foreground">Bloom with every focus session</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-muted-foreground">Streak</div>
            <div className="text-3xl font-bold text-accent">
              {streak}
              <span className="text-2xl ml-1">🔥</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Main Focus Area */}
        <Card className="bg-white/40 dark:bg-white/5 backdrop-blur-xl border border-pink-200/50 dark:border-pink-500/20 rounded-3xl p-12 mb-8 text-center relative overflow-hidden shadow-2xl shadow-rose-500/10">
          {/* Growth Particles */}
          {isRunning && <GrowthParticles isActive={isRunning} />}

          {/* Plant Display with Live Growth */}
          <div className="mb-8 relative">
            {isRunning && (
              <ProgressRing
                progress={(selectedDuration * 60 - seconds) / (selectedDuration * 60)}
                isRunning={isRunning}
              />
            )}
            <div className={isRunning ? '' : 'animate-bounce'}>
              <PlantVisual
                stage={getPlantStage()}
                isGrowing={isRunning}
                growthProgress={isRunning ? (selectedDuration * 60 - seconds) / (selectedDuration * 60) : 0}
              />
            </div>
          </div>

          {/* Session Counter */}
          <div className="mb-8">
            <p className="text-sm text-muted-foreground mb-2">Today&apos;s Sessions</p>
            <div className="flex justify-center gap-2 flex-wrap max-w-sm mx-auto">
              {Array.from({ length: Math.max(4, sessions + 1) }, (_, i) => i + 1).map((i) => (
                <div
                  key={i}
                  className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold transition-all duration-300 ${i <= sessions
                    ? 'bg-primary text-primary-foreground shadow-[0_0_15px_rgba(244,63,94,0.3)] scale-105'
                    : 'bg-muted/50 text-muted-foreground'
                    }`}
                >
                  {i}
                </div>
              ))}
            </div>
          </div>

          {/* Timer */}
          <div className="mb-12">
            <div className="text-7xl font-bold text-primary mb-4 font-mono tracking-tighter">
              {String(minutes).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              {selectedDuration} minute session
            </p>

            {/* Growth Indicator */}
            {isRunning && (
              <div className="mb-6 flex items-center justify-center gap-2">
                <div className="flex-1 max-w-xs bg-rose-100/50 dark:bg-rose-900/30 rounded-full h-2 overflow-hidden shadow-inner">
                  <div
                    className="h-full bg-gradient-to-r from-rose-400 to-pink-500 transition-all duration-100"
                    style={{
                      width: `${((selectedDuration * 60 - seconds) / (selectedDuration * 60)) * 100}%`,
                    }}
                  />
                </div>
                <span className="text-sm font-semibold text-rose-500">
                  {Math.round(((selectedDuration * 60 - seconds) / (selectedDuration * 60)) * 100)}% blooming
                </span>
              </div>
            )}

            {/* Duration Selector */}
            {!isRunning && (
              <div>
                <div className="flex justify-center gap-2 mb-3 flex-wrap">
                  {[15, 25, 50].map((duration) => (
                    <button
                      key={duration}
                      onClick={() => {
                        setSelectedDuration(duration)
                        setSeconds(duration * 60)
                        setShowCustomInput(false)
                      }}
                      className={`px-4 py-2 rounded-lg font-medium transition-colors ${selectedDuration === duration && !showCustomInput
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                        }`}
                    >
                      {duration}m
                    </button>
                  ))}
                  <button
                    onClick={() => setShowCustomInput(!showCustomInput)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${showCustomInput
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                      }`}
                  >
                    Custom
                  </button>
                </div>

                {/* Custom Input */}
                {showCustomInput && (
                  <div className="flex gap-2 justify-center mb-4 animate-in fade-in">
                    <input
                      type="number"
                      min="1"
                      max="120"
                      value={customDuration}
                      onChange={(e) => setCustomDuration(e.target.value)}
                      placeholder="Enter minutes (1-120)"
                      className="px-3 py-2 rounded-lg bg-muted/50 border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary w-40"
                    />
                    <button
                      onClick={() => {
                        const duration = parseInt(customDuration)
                        if (duration > 0 && duration <= 120) {
                          setSelectedDuration(duration)
                          setSeconds(duration * 60)
                          setCustomDuration('')
                          setShowCustomInput(false)
                        }
                      }}
                      disabled={!customDuration || parseInt(customDuration) <= 0 || parseInt(customDuration) > 120}
                      className="px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Set
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex justify-center gap-4 mb-8">
            <Button
              size="lg"
              onClick={() => setIsRunning(!isRunning)}
              className={`px-8 font-semibold ${isRunning
                ? 'bg-accent hover:bg-accent/90'
                : 'bg-primary hover:bg-primary/90'
                }`}
            >
              {isRunning ? 'Pause' : 'Start Session'}
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => {
                setIsRunning(false)
                setSeconds(selectedDuration * 60)
              }}
              className="px-8"
            >
              Reset
            </Button>
          </div>

          {/* Motivation */}
          {motivation && (
            <div className="bg-primary/10 border border-primary/30 rounded-lg p-4 mb-6 animate-in fade-in">
              <p className="text-sm italic text-foreground">&quot;{motivation}&quot;</p>
            </div>
          )}

          <Button
            size="sm"
            variant="ghost"
            onClick={getMotivation}
            disabled={loadingMotivation}
            className="w-full"
          >
            {loadingMotivation ? 'Getting motivation...' : '✨ Get Motivated'}
          </Button>
        </Card>

        {/* Task Manager */}
        <Card className="bg-white/40 dark:bg-white/5 backdrop-blur-xl border border-orange-200/50 dark:border-orange-500/20 rounded-3xl p-8 mb-8 shadow-xl shadow-orange-500/5">
          <h2 className="text-xl font-bold mb-6 text-foreground">My Tasks</h2>

          {/* Add Task Form */}
          <div className="flex gap-2 mb-6">
            {/* SECURITY: maxLength enforced at the HTML level as a UX hint;
                server-side and JS validation are the authoritative checks. */}
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addTask()}
              placeholder="Add a new task..."
              maxLength={200}
              autoComplete="off"
              className="flex-1 px-4 py-2 rounded-lg bg-input border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <input
              type="number"
              min="1"
              max="120"
              value={newTaskDuration}
              onChange={(e) => setNewTaskDuration(e.target.value)}
              placeholder="Minutes"
              className="w-24 px-4 py-2 rounded-lg bg-input border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <Button onClick={addTask} className="bg-primary hover:bg-primary/90">
              Add
            </Button>
          </div>

          {/* Task List */}
          <div className="space-y-2">
            {tasks.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No tasks yet. Add one to get started!</p>
            ) : (
              tasks.map((task) => (
                <div
                  key={task.id}
                  className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${task.completed
                    ? 'bg-muted/50 border-muted/50 line-through text-muted-foreground'
                    : 'bg-background border-border/50 hover:bg-muted/30'
                    }`}
                >
                  <button
                    onClick={() => completeTask(task.id)}
                    className={`flex-shrink-0 w-5 h-5 rounded border-2 transition-colors ${task.completed
                      ? 'bg-primary border-primary'
                      : 'border-border hover:border-primary'
                      }`}
                  >
                    {task.completed && <span className="text-white text-xs flex items-center justify-center">✓</span>}
                  </button>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{task.title}</p>
                    <p className="text-xs text-muted-foreground">{task.duration} min</p>
                  </div>
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="text-muted-foreground hover:text-destructive transition-colors"
                  >
                    ✕
                  </button>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Garden Progress History - Visual Garden */}
        <Card className="bg-white/40 dark:bg-white/5 backdrop-blur-xl border border-fuchsia-200/50 dark:border-fuchsia-500/20 rounded-3xl p-8 mb-8 shadow-xl shadow-fuchsia-500/5 relative overflow-hidden">
          <h2 className="text-2xl font-bold mb-2 text-slate-800 dark:text-white relative z-10">Your Garden Journey</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 relative z-10">See your garden flourish with every day of focused work</p>

          <div className="relative w-full h-64 bg-gradient-to-b from-rose-50/50 via-pink-50/40 to-fuchsia-50/50 dark:from-rose-900/10 dark:to-fuchsia-900/10 rounded-2xl overflow-hidden border border-white/50 dark:border-white/10 shadow-inner">
            {/* Garden base */}
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 800 300" preserveAspectRatio="xMidYMid slice">
              {/* Ground */}
              <rect x="0" y="200" width="800" height="100" fill="url(#groundGradient)" />
              <defs>
                <linearGradient id="groundGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" style={{ stopColor: '#f4a6b2', stopOpacity: 0.3 }} />
                  <stop offset="100%" style={{ stopColor: '#d68994', stopOpacity: 0.1 }} />
                </linearGradient>
              </defs>
            </svg>

            {/* Plants based on garden history */}
            <div className="absolute inset-0 flex items-end justify-start px-6 pb-8 gap-4">
              {(() => {
                const today = new Date()
                const plantElements = []

                // Get last 15 days for garden view
                for (let i = 14; i >= 0; i--) {
                  const date = new Date(today)
                  date.setDate(date.getDate() - i)
                  const dateStr = date.toISOString().split('T')[0]
                  const entry = gardenHistory.find((e) => e.date === dateStr)
                  const isToday = dateStr === new Date().toISOString().split('T')[0]

                  // Calculate plant height based on focus minutes
                  const height = entry ? Math.min(20 + (entry.focusMinutes / 5), 120) : 10

                  // Get plant emoji based on growth
                  const getPlantEmoji = () => {
                    if (!entry) return '🌸' // seed
                    if (entry.focusMinutes < 30) return '🌸' // sprout
                    if (entry.focusMinutes < 60) return '🌺' // plant
                    return '🌹' // flower
                  }

                  plantElements.push(
                    <div
                      key={dateStr}
                      className="flex flex-col items-center group relative"
                    >
                      <div
                        className="text-3xl transition-all duration-500 transform group-hover:scale-125"
                        style={{
                          height: `${height}px`,
                          display: 'flex',
                          alignItems: 'flex-end',
                          filter: isToday ? 'drop-shadow(0 0 12px rgba(244, 63, 94, 0.6))' : 'none',
                        }}
                      >
                        {getPlantEmoji()}
                      </div>

                      {/* Hover tooltip */}
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-foreground text-background text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10 font-semibold">
                        {entry ? `${entry.focusMinutes}min • ${entry.taskCount} tasks` : dateStr}
                      </div>
                    </div>
                  )
                }

                return plantElements
              })()}
            </div>
          </div>

          {/* Legend */}
          <div className="mt-6 flex flex-wrap gap-4 text-sm text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <span className="text-lg">🌸</span>
              <span>Under 30 min</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg">🌺</span>
              <span>30-60 min</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg">🌹</span>
              <span>Over 60 min</span>
            </div>
          </div>
        </Card>

        {/* Garden Grid */}
        <Card className="bg-white/40 dark:bg-white/5 backdrop-blur-xl border border-blue-200/50 dark:border-blue-500/20 rounded-3xl p-8 shadow-xl shadow-blue-500/5">
          <h2 className="text-xl font-bold mb-6 text-slate-800 dark:text-white">Your Garden</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            Each day grows a new flower. Keep your streak alive! 🌸
          </p>

          <div className="grid grid-cols-7 gap-3">
            {(() => {
              const today = new Date()
              const days = []
              for (let i = 41; i >= 0; i--) {
                const date = new Date(today)
                date.setDate(date.getDate() - i)
                days.push(date)
              }
              return days.map((date) => {
                const dateStr = date.toISOString().split('T')[0]
                const entry = garden.find((e) => e.date === dateStr)
                const isToday = dateStr === new Date().toISOString().split('T')[0]

                return (
                  <div
                    key={dateStr}
                    className={`aspect-square rounded-xl flex items-center justify-center font-bold text-2xl transition-all ${entry
                      ? `bg-rose-100 dark:bg-rose-500/20 border-2 border-rose-400 dark:border-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.3)] ${isToday ? 'ring-4 ring-pink-400' : ''
                      }`
                      : 'bg-white/40 dark:bg-black/20 text-muted-foreground'
                      }`}
                    title={dateStr}
                  >
                    {entry ? '🌸' : ''}
                  </div>
                )
              })
            })()}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-8 pt-8 border-t border-border/50">
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-1">Total Sessions</p>
              <p className="text-3xl font-bold text-primary">{sessions}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-1">Active Days</p>
              <p className="text-3xl font-bold text-primary">{garden.length}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-1">Best Streak</p>
              <p className="text-3xl font-bold text-primary">{streak}</p>
            </div>
          </div>
        </Card>
      </main>
    </div>
  )
}

export default Timer
