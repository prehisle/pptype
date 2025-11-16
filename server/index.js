import express from 'express'
import cors from 'cors'
import { createServer } from 'http'
import { Server } from 'socket.io'
import { nanoid } from 'nanoid'

const app = express()
app.use(cors())
app.use(express.json())

const httpServer = createServer(app)
const io = new Server(httpServer, {
  cors: {
    origin: '*'
  }
})

// In-memory room state
const rooms = new Map()

function getRoom(roomCode) {
  return rooms.get(roomCode)
}

function ensureRoom(roomCode, settings = {}) {
  if (!rooms.has(roomCode)) {
    rooms.set(roomCode, {
      code: roomCode,
      settings: {
        difficulty: settings.difficulty || 'medium',
        maxPlayers: settings.maxPlayers || 4,
        isPrivate: settings.isPrivate ?? false,
        textLength: settings.textLength || 100
      },
      players: new Map(),
      started: false,
      startCountdown: null,
      firstFinishAt: null,
      round: 1,
      progress: new Map(),
      textContent: defaultText(settings.difficulty || 'medium')
    })
  }
  return rooms.get(roomCode)
}

function defaultText(difficulty) {
  const texts = {
    easy: [
      'Practice makes perfect. Keep typing to improve your speed and accuracy.'
    ],
    medium: [
      'Technology has revolutionized communication in the modern era, enabling rapid information exchange.'
    ],
    hard: [
      'Quantum computation leverages superposition and entanglement to achieve exponential performance improvements.'
    ]
  }
  const list = texts[difficulty] || texts.medium
  return list[Math.floor(Math.random() * list.length)]
}

// REST APIs
app.post('/api/rooms/create', (req, res) => {
  const { difficulty = 'medium', maxPlayers = 4, isPrivate = false, textLength = 100 } = req.body || {}
  const roomCode = nanoid(6).toUpperCase()
  const room = ensureRoom(roomCode, { difficulty, maxPlayers, isPrivate, textLength })
  res.json({ roomId: roomCode, roomCode, status: 'ok' })
})

app.post('/api/rooms/join', (req, res) => {
  const { roomCode, username } = req.body || {}
  const room = getRoom(roomCode)
  if (!room) return res.status(404).json({ error: 'Room not found' })
  if (room.players.size >= room.settings.maxPlayers) return res.status(400).json({ error: 'Room full' })
  res.json({ status: 'ok' })
})

// Socket.io
io.on('connection', (socket) => {
  socket.on('join_room', ({ roomId, username }) => {
    const room = ensureRoom(roomId)
    const userId = socket.id
    room.players.set(userId, { id: userId, username })
    socket.join(roomKey(roomId))
    io.to(roomKey(roomId)).emit('player_joined', { userId, username })

    // If not started, optionally broadcast countdown info (client has its own pre-countdown)
  })

  socket.on('leave_room', ({ roomId }) => {
    const room = getRoom(roomId)
    if (!room) return
    room.players.delete(socket.id)
    room.progress.delete(socket.id)
    socket.leave(roomKey(roomId))
    io.to(roomKey(roomId)).emit('player_left', { userId: socket.id })
  })

  socket.on('typing_update', ({ roomId, progress }) => {
    const room = getRoom(roomId)
    if (!room) return
    const userId = socket.id
    room.progress.set(userId, progress)
    io.to(roomKey(roomId)).emit('typing_update', { userId, progress })

    if (progress.isCompleted) {
      // First finisher window 30s
      if (!room.firstFinishAt) {
        room.firstFinishAt = Date.now()
        setTimeout(() => {
          // End if not already ended
          if (rooms.has(roomId)) {
            const nextRound = room.round + 1
            room.round = nextRound
            io.to(roomKey(roomId)).emit('competition_end', { reason: '30s_after_first_finish', nextRound })
          }
        }, 30000)
      }
      // Check all completed
      const allDone = Array.from(room.players.keys()).every((uid) => {
        const pg = room.progress.get(uid)
        return pg && pg.isCompleted
      })
      if (allDone) {
        const nextRound = room.round + 1
        room.round = nextRound
        io.to(roomKey(roomId)).emit('competition_end', { reason: 'all_completed', nextRound })
      }
    }
  })

  socket.on('disconnect', () => {
    // Remove user from all rooms
    for (const [code, room] of rooms.entries()) {
      if (room.players.has(socket.id)) {
        room.players.delete(socket.id)
        room.progress.delete(socket.id)
        io.to(roomKey(code)).emit('player_left', { userId: socket.id })
      }
    }
  })
})

function roomKey(code) {
  return `room:${code}`
}

const PORT = process.env.PORT || 3001
httpServer.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`)
})