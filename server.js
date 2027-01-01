const express = require("express")
const path = require("path")
const app = express()
const PORT = process.env.PORT || 3000
const db = require("./db")

const getTaskStatement = db.prepare("SELECT * FROM tasks")
const postTaskStatement = db.prepare("INSERT INTO tasks (id, text, done) VALUES (?, ?, ?)")
const deleteTaskStatement = db.prepare("DELETE FROM tasks WHERE id=?")
const putTaskStatement = db.prepare("UPDATE tasks SET done=? WHERE id=?")

app.use(express.json())
app.use(express.static(path.join(__dirname, 'public')))

app.get('/tasks', (req, res) => {
    const rows = getTaskStatement.all().map(obj => {
        obj.done = Boolean(obj.done)
        return obj
    })

    res.json(rows)
})

app.post('/tasks', (req, res) => {
    const text_ = req.body?.text // shorthand for req.body !== null && req.body !== undefined ? req.body.text : undefined

    if(typeof text_ !== 'string' || text_.trim() === ''){
        return res.status(400).json({error: "Text is required.."}) // return important; prevents the server from crashing
    } 
    
    const newTask = {
        id: crypto.randomUUID(), // More secure ID than Date.now()
        text: text_.trim(),
        done: false
    }

    postTaskStatement.run(newTask.id, newTask.text, newTask.done ? 1 : 0)

    res.status(201).json({ok: true, newTask: newTask})
})

app.delete('/tasks/:id', (req, res) => {
    const id = req.params.id

    const result = deleteTaskStatement.run(id) // returns object that contains details like changes made

    if(result.changes === 0){
        return res.status(404).json({error: "Task not found.."}) 
    }

    res.status(200).json({ok: true})
})

app.put('/tasks/:id', (req, res) => {
    const id = req.params.id
    const done = req.body?.done

    if(typeof done !== "boolean"){
        return res.status(400).json({error: "Invalid Operation - done must be true/false.."})
    }

    const result = putTaskStatement.run(done ? 1 : 0, id)

    if(result.changes === 0){
        return res.status(404).json({error: "Task not found.."}) 
    }

    res.status(200).json({ok: true})
})

app.listen(PORT, () => {
    console.log(`❤️  User Connected: http://localhost:${PORT}`)
})
