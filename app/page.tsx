'use client'

import { useState, useEffect } from 'react'

interface Workout {
  id: string
  name: string
  sets: number
  reps: number
  duration: number
}

interface DayWorkouts {
  [key: string]: Workout[]
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export default function Home() {
  const [workouts, setWorkouts] = useState<DayWorkouts>({})
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedDay, setSelectedDay] = useState('')
  const [workoutForm, setWorkoutForm] = useState({
    name: '',
    sets: 3,
    reps: 10,
    duration: 30
  })

  useEffect(() => {
    const saved = localStorage.getItem('workouts')
    if (saved) {
      setWorkouts(JSON.parse(saved))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('workouts', JSON.stringify(workouts))
  }, [workouts])

  const openModal = (day: string) => {
    setSelectedDay(day)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setWorkoutForm({
      name: '',
      sets: 3,
      reps: 10,
      duration: 30
    })
  }

  const addWorkout = () => {
    if (!workoutForm.name.trim()) return

    const newWorkout: Workout = {
      id: Date.now().toString(),
      ...workoutForm
    }

    setWorkouts(prev => ({
      ...prev,
      [selectedDay]: [...(prev[selectedDay] || []), newWorkout]
    }))

    closeModal()
  }

  const deleteWorkout = (day: string, workoutId: string) => {
    setWorkouts(prev => ({
      ...prev,
      [day]: prev[day].filter(w => w.id !== workoutId)
    }))
  }

  const getCurrentDay = () => {
    const dayIndex = new Date().getDay()
    return DAYS[dayIndex === 0 ? 6 : dayIndex - 1]
  }

  return (
    <div className="container">
      <div className="header">
        <h1>Workout Planner</h1>
        <p>Plan your weekly fitness routine</p>
      </div>

      <div className="week-view">
        {DAYS.map(day => {
          const dayWorkouts = workouts[day] || []
          const isToday = day === getCurrentDay()

          return (
            <div key={day} className={`day-card ${isToday ? 'active' : ''}`}>
              <div className="day-header">
                <div className="day-name">
                  {day} {isToday && '(Today)'}
                </div>
                <button className="add-btn" onClick={() => openModal(day)}>
                  + Add
                </button>
              </div>

              {dayWorkouts.length === 0 ? (
                <div className="empty-state rest-day">Rest day</div>
              ) : (
                <div className="workout-list">
                  {dayWorkouts.map(workout => (
                    <div key={workout.id} className="workout-item">
                      <div className="workout-info">
                        <div className="workout-name">{workout.name}</div>
                        <div className="workout-details">
                          {workout.sets} sets × {workout.reps} reps • {workout.duration} min
                        </div>
                      </div>
                      <button
                        className="delete-btn"
                        onClick={() => deleteWorkout(day, workout.id)}
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {modalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Add Workout - {selectedDay}</h2>

            <div className="form-group">
              <label>Exercise Name</label>
              <input
                type="text"
                placeholder="e.g., Push-ups, Squats"
                value={workoutForm.name}
                onChange={e => setWorkoutForm({ ...workoutForm, name: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Sets</label>
              <input
                type="number"
                min="1"
                value={workoutForm.sets}
                onChange={e => setWorkoutForm({ ...workoutForm, sets: parseInt(e.target.value) || 1 })}
              />
            </div>

            <div className="form-group">
              <label>Reps</label>
              <input
                type="number"
                min="1"
                value={workoutForm.reps}
                onChange={e => setWorkoutForm({ ...workoutForm, reps: parseInt(e.target.value) || 1 })}
              />
            </div>

            <div className="form-group">
              <label>Duration (minutes)</label>
              <input
                type="number"
                min="1"
                value={workoutForm.duration}
                onChange={e => setWorkoutForm({ ...workoutForm, duration: parseInt(e.target.value) || 1 })}
              />
            </div>

            <div className="modal-actions">
              <button className="btn-secondary" onClick={closeModal}>
                Cancel
              </button>
              <button className="btn-primary" onClick={addWorkout}>
                Add Workout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
