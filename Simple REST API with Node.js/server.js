const express = require("express");
const app = express();  //create an expressapplication

const port = 3000;

//middleware
app.use(express.json());

let notes = [];

//generate uniquesid for notes
let nextId = 1;

//CRUDE operation
//1. CREATE A NOTE (POST)

app.post("/api/notes",(req,res) => {
    const {title, content } = req.body;

    //validation
    if(!title || !content ||
        typeof title !== "string" ||
        typeof content !== "string" ||
        !title.trim() || !content.trim()){
            return res.status(400).json({
                message: "Title and content are required."
            });
        }
        const newNote= {
            id: nextId++,
            title: title.trim(),
            content: content.trim(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
    };

    notes.push(newNote);

    //send the created note as response

    res.status(201).json({
        message: "Note created successfully!",
        note: newNote
    });
});

//2. READ ALL NOTES (GET)
app.get("/api/notes",(req,res) => {
    res.status(200).json(notes);
});

//3. VIEW ONE NOTE BY ID
app.get("/api/notes/:id",(req,res) => {
    const id =Number(req.params.id);
    const note = notes.find(note => note.id === id);

    if(!note){
        return res.status(404).json({
            message: "Note notfound."
        });
    }
    res.status(200).json(note);
});

//4. UPDATE A NOTE(PATCH)

app.patch("/api/notes/:id",(req,res) => {
    const id = Number(req.params.id);

    const note = notes.find(note => note.id === id);
    if(!note) {
        return res.status(404).json({
            message: "Note not found."
        });
    }

    //read the updated info
    const {title, content} = req.body;

    //validate
    if(title !== undefined) {
        if(typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                message: "Title must be a non-empty string."
            });
        }
        note.title = title.trim();
    }

    if(content !== undefined){
        if(typeof content !== "string" || !content.trim()){
            return res.status(400).json({
                message: "Content must be a non-empty string."
            });
        }
        note.content = content.trim();
    }
    note.updatedAt = new Date().toISOString();

    res.status(200).json({
        message: "Note updated successfully!",
        note: note
    });
});

//5. DELETE A NOTE
app.delete("/api/notes/:id",(req,res) => {
    const id = Number(req.params.id);

    const noteIndex = notes.findIndex(note => note.id === id);

    if(noteIndex === -1){
        return res.status(404).json({
            message: "Note not found."
        });
    }
    notes.splice(noteIndex, 1);

    res.status(200).json({
        message: "Note deleted Successfully!"
    });
});

//start the server

app.listen(port, () => {
    console.log(`server isrunning at http://localhost:${PORT}`);
});
