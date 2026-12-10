const express = require('express')
const db = require('../db')

const router = express.Router()

const selectAll = db.prepare('SELECT id, b_id, title, rating, created_at FROM genres ORDER BY id')
const selectById = db.prepare('SELECT id, b_id, title, rating, created_at FROM genres WHERE id = ?')
const insertC = db.prepare('INSERT INTO genres (b_id, title, rating) VALUES (?, ?, ?)')
const updateC = db.prepare('UPDATE genres SET title = ?, rating = ? WHERE id = ?')
const deleteC = db.prepare('DELETE FROM genres WHERE id = ?')


const selectParent = db.prepare("SELECT id FROM books WHERE id = ?")

router.get('/', (req, res) => {
res.json(selectAll.all())
})

router.post('/', (req, res) => {
const parentId = Number(req.body?.b_id)

if (!Number.isInteger(parentId) || parentId <= 0) {
return res.status(400).json({ error: "Параметр b_id должен быть положительным целым числом" })
}

if (!selectParent.get(parentId)) {
return res.status(404).json({ error: `Родитель с id=${parentId} не найден` })
}

const rawTitle = req.body?.title
if (typeof rawTitle !== 'string') {
return res.status(400).json({ error: 'Поле title обязательно и должно быть строкой' })
}
const title = rawTitle.trim()
if (title.length === 0) {
return res.status(400).json({ error: 'Поле title не может быть пустым' })
}
if (title.length > 200) {
return res.status(400).json({ error: 'Поле title не должно быть длиннее 200 символов' })
}

const rating = req.body?.rating
if (typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5) {
return res.status(400).json({ error: "Поле rating должно быть целым числом от 1 до 5" })
}

const { lastInsertRowid } = insertC.run(parentId, title, rating)
res.status(201).json(selectById.get(lastInsertRowid))
})


router.get('/:id', (req, res) => {
const id = Number(req.params.id)

if (!Number.isInteger(id) || id <= 0) {
return res.status(400).json({ error: 'Параметр id должен быть положительным целым числом' })
}

const row = selectById.get(id)
if (!row) {
return res.status(404).json({ error: `Сущность C с id=${id} не найдена` })
}
res.json(row)
})

router.patch('/:id', (req, res) => {
const id = Number(req.params.id)

if (!Number.isInteger(id) || id <= 0) {
return res.status(400).json({ error: 'Параметр id должен быть положительным целым числом' })
}

const row = selectById.get(id)
if (!row) {
return res.status(404).json({ error: `Сущность C с id=${id} не найдена` })
}

const body = req.body ?? {}

const hasTitle = Object.prototype.hasOwnProperty.call(body, "title")
const hasRating = Object.prototype.hasOwnProperty.call(body, "rating")

if (!hasTitle && !hasRating) {
return res.status(400).json({ error: "Передайте хотя бы одно поле: title или rating" })
}


let finalTitle = row.title
if (hasTitle) {
if (typeof body.title !== 'string') {
return res.status(400).json({ error: 'Поле title обязательно и должно быть строкой' })
}
finalTitle = body.title.trim()
if (finalTitle.length === 0) {
return res.status(400).json({ error: 'Поле title не может быть пустым' })
}
if (finalTitle.length > 200) {
return res.status(400).json({ error: 'Поле title не должно быть длиннее 200 символов' })}
}
let finalRating = row.rating
if (hasRating) {
if (typeof body.rating !== "number" || !Number.isInteger(body.rating) || body.rating < 1 || body.rating > 5) {
return res.status(400).json({ error: "Поле rating должно быть целым числом от 1 до 5" })
}
finalRating = body.rating
}
updateC.run(finalTitle, finalRating, id)
res.json(selectById.get(id))
})
router.delete('/:id', (req, res) => {
const id = Number(req.params.id)

if (!Number.isInteger(id) || id <= 0) {
return res.status(400).json({ error: 'Параметр id должен быть положительным целым числом' })
}
const row = selectById.get(id)
if (!row) {
return res.status(404).json({ error: `Сущность C с id=${id} не найдена` })
}

deleteC.run(id)
res.status(204).send()
})

module.exports = router