const express = require("express")
const app = express()
const db = require('./db')

app.use(express.json())

app.use((req, res, next) => {
    const startedAt = new Date()

    res.on("finish", () => {
        console.log(
            `${startedAt.toISOString()} - ${req.method} ${req.originalUrl}`,
        )
    })

    next()
})

app.get("/api", (req, res) => {
    res.json({ message: "Service is healthy" })
})

const aRouter = require('./routes/authors')
const bRouter = require('./routes/books')
const cRouter = require('./routes/genres')

app.use('/api/authors', aRouter)
app.use('/api/books', bRouter)
app.use('/api/genres', cRouter)

app.use((req, res) => {
    res.status(404).json({ error: `Маршрут ${req.originalUrl} не найден` })
})

app.use((err, req, res, next) => {
    console.error(err)
    res.status(500).json({ error: "Внутренняя ошибка сервера" })
})

module.exports = app
