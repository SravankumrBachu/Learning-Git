import express from 'express'
import fs from 'fs'
import path from 'path'
import cors from 'cors'

const app = express()
app.use(cors())
app.use(express.json())

const DATA_PATH = path.join(process.cwd(), 'src', 'data', 'data.json')

function readData() {
  try {
    const raw = fs.readFileSync(DATA_PATH, 'utf8')
    return JSON.parse(raw)
  } catch (err) {
    return { users: [] }
  }
}

function writeData(data) {
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2), 'utf8')
}

app.get('/users', (req, res) => {
  const data = readData()
  res.json(data.users || [])
})

app.get('/users/:id', (req, res) => {
  const data = readData()
  const u = (data.users || []).find(x => String(x.id) === String(req.params.id))
  if (!u) return res.status(404).json({ error: 'Not found' })
  res.json(u)
})

app.post('/users', (req, res) => {
  const data = readData()
  const users = data.users || []
  const id = users.length > 0 ? Math.max(...users.map(u => Number(u.id) || 0)) + 1 : 1
  const user = { id, ...req.body }
  users.push(user)
  writeData({ users })
  res.status(201).json(user)
})

app.put('/users/:id', (req, res) => {
  const data = readData()
  const users = data.users || []
  const idx = users.findIndex(x => String(x.id) === String(req.params.id))
  if (idx === -1) return res.status(404).json({ error: 'Not found' })
  users[idx] = { ...users[idx], ...req.body }
  writeData({ users })
  res.json(users[idx])
})

app.delete('/users/:id', (req, res) => {
  const data = readData()
  let users = data.users || []
  const idx = users.findIndex(x => String(x.id) === String(req.params.id))
  if (idx === -1) return res.status(404).json({ error: 'Not found' })
  const removed = users.splice(idx, 1)[0]
  writeData({ users })
  res.json(removed)
})

const port = process.env.PORT || 4000
app.listen(port, () => {
  console.log(`API server listening on http://localhost:${port}`)
})
