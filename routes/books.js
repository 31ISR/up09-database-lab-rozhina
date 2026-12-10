const express = require('express')
const db = require('../db')

const router = express.Router()
const selectAll = db.prepare(
    'SELECT id, a_id, title, done, created_at FROM books ORDER BY id',
)
const selectById = db.prepare(
    'SELECT id, a_id, title, done, created_at FROM books WHERE id = ?',
)
const insertB = db.prepare('INSERT INTO books(a_id, title, done) VALUES (?, ?, ?)')
const updateB = db.prepare('UPDATE books SET title = ? WHERE id = ?')
const deleteB = db.prepare('DELETE FROM books WHERE id = ?')
const selectParent = db.prepare("SELECT id FROM authors WHERE id = ?")

router.post("/", (req, res) => {
    const aId = Number(req.body?.project_id)

    if (!Number.isInteger(aId) || aId <= 0) {
        return res.status(400).json({ error: "Параметр a_id должен быть положительным целым числом" })
    }

    const parent = selectParent.get(aId)

    if (!parent) {
        return res.status(404).json({ error: `Проект с id=${aId} не найден` })
    }

    const rawTitle = req.body?.title

    if (typeof rawTitle !== 'string') {
        return res
            .status(400)
            .json({ error: 'Поле title обязательно и должно быть строкой' })
    }

    const title = rawTitle.trim()

    if (title.length === 0) {
        return res
            .status(400)
            .json({ error: 'Поле title не может быть пустым' })
    }

    if (title.length > 200) {
        return res
            .status(400)
            .json({ error: 'Поле title не должно быть длиннее 200 символов' })
    }

    const { lastInsertRowid } = insertB.run(aId, title, 0)
    const row = selectById.get(lastInsertRowid)

    res.status(201).json({ ...row, done: Boolean(row.done) })
})
module.exports = router