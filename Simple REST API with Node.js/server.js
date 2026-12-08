const express = require("express");
//import swagger packages for its documentation
const swaggerUi = require("swagger-ui-express");
const swaggerJsdoc = require("swagger-jsdoc");


const app = express();  //create an expressapplication

const PORT = 3000;

//middleware
app.use(express.json());

//swagger configuration
const swaggerOptions = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Simple REST API with Node.js",
            version: "1.0.0",
            description: "A simple REST API built with Node.js and Express."
        },
        servers: [
            {
                url: `http://localhost:${PORT}`,
                description: "Development server"
            }
        ]
    },
    apis: ["./server.js"]
};

//generate swagger doc
const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));


let notes = [];

//generate uniquesid for notes
let nextId = 1;

//CRUDE operation
//1. CREATE A NOTE (POST)
/**
 * @swagger
 * /api/notes:
 *   post:
 *     summary: Create a new note
 *     description: Create a new note with a title and content.
 *     tags: [Notes]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - content
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Sample Note Title"
 *               content:
 *                 type: string
 *                 example: "Sample Note Content"
 *     responses:
 *      201:
 *         description: Note created successfully
 *      400:
 *        description: Bad request. Title and content are required.
 */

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
/**
 * @swagger
 * /api/notes:
 *   get:
 *     summary: Get all notes
 *     description: Retrieve a list of all notes.
 *     tags: [Notes]
 *     responses:
 *       200:
 *         description: A list of notes.
 */
app.get("/api/notes",(req,res) => {
    res.status(200).json(notes);
});

//3. VIEW ONE NOTE BY ID
/**
 * @swagger
 * /api/notes/{id}:
 *   get:
 *     summary: Get a note by ID
 *     description: Retrieve a single note by its ID.
 *     tags: [Notes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The ID of the note to retrieve.
 *     responses:
 *       200:
 *         description: Note found and returned successfully.
 *       404:
 *         description: Note not found.
 */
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
/**
 * @swagger
 * /api/notes/{id}:
 *   patch:
 *     summary: Update a note by ID
 *     description: Update the title and/or content of a note by its ID.
 *     tags: [Notes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The ID of the note to update.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Updated Note Title"
 *               content:
 *                 type: string
 *                 example: "Updated Note Content"
 *     responses:
 *       200:
 *         description: Note updated successfully.
 *       400:
 *         description: Bad request. Title and content must be non-empty strings.
 *       404:
 *         description: Note not found.
 */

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
/**
 * @swagger
 * /api/notes/{id}:
 *   delete:
 *     summary: Delete a note by ID
 *     description: Delete a note by its ID.
 *     tags: [Notes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The ID of the note to delete.
 *     responses:
 *       200:
 *         description: Note deleted successfully.
 *       404:
 *         description: Note not found.
 */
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

app.listen(PORT, () => {
    console.log(`server isrunning at http://localhost:${PORT}`);
});
