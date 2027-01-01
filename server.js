const express = require("express")
const path = require("path")
const app = express()
const PORT = process.env.PORT || 3000
const db = require("./db")

let tasks = []
const getTaskStatement = db.prepare("SELECT * FROM tasks")
const postTaskStatement = db.prepare("INSERT INTO tasks (id, text, done) VALUES (?, ?, ?)")
app.use(express.json())
app.use(express.static(path.join(__dirname, 'public')))

app.get('/tasks', (req, res) => {
    const rows = getTaskStatement.all().map(obj => {
        if(obj.done === 0){
            obj.done = false
        } else {
            obj.done = true
        }
        return obj
    })

    res.json(rows)
})

// POST /tasks
// Body: { text: string, required }
// Success: 201 + the new task { id, text, done }
// Failure: 400 + { error: "text is required" }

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

    if(tasks.find((task) => task.id === id) === undefined){
        return res.status(404).json({error: "Invalid Message ID.."})
    }

    tasks = tasks.filter((task) => task.id !== id)

    res.status(200).json({ok: true})
})

app.put('/tasks/:id', (req, res) => {
    const id = req.params.id
    const done = req.body?.done

    if(typeof done !== "boolean"){
        return res.status(400).json({error: "Invalid Operation - done must be true/false.."})
    }

    const task = tasks.find((task) => task.id === id)
    if(task === undefined){
        return res.status(404).json({error: "Invalid Message ID.."})
    }

    task.done = done

    res.status(200).json({ok: true})
})

app.listen(PORT, () => {
    console.log(`❤️  User Connected: http://localhost:${PORT}`)
})
