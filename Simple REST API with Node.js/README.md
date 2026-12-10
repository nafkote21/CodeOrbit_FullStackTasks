# Simple REST API with Node.js

A small REST API for creating and managing notes, built with Node.js and Express. Notes are stored in memory, so they are cleared whenever the server restarts.

## Requirements

- Node.js and npm

## Run locally

From this directory, install the dependencies and start the server:

```bash
npm install
node server.js
```

The API runs at `http://localhost:3000`. To restart automatically when files change, run `npx nodemon server.js`.

## API documentation

Interactive Swagger documentation is available at [http://localhost:3000/api-docs](http://localhost:3000/api-docs) while the server is running.

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/notes` | Create a note |
| `GET` | `/api/notes` | List all notes |
| `GET` | `/api/notes/:id` | Get a note by ID |
| `PATCH` | `/api/notes/:id` | Update a note's title and/or content |
| `DELETE` | `/api/notes/:id` | Delete a note |

### Create a note

Send a JSON body with non-empty `title` and `content` strings:

```json
{
  "title": "First note",
  "content": "Hello from the API."
}
```

Example request:

```bash
curl -X POST http://localhost:3000/api/notes \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"First note\",\"content\":\"Hello from the API.\"}"
```

The API returns `201 Created` with the new note, including its `id`, `createdAt`, and `updatedAt` fields.

### Read, update, and delete notes

- `GET /api/notes` returns an array of notes.
- `GET /api/notes/1` returns the note with ID `1`.
- `PATCH /api/notes/1` accepts either or both fields, for example `{"title":"Updated title"}`. Supplied fields must be non-empty strings.
- `DELETE /api/notes/1` deletes the note.

Requests for unknown IDs return `404 Not Found`. Invalid note data returns `400 Bad Request`.
