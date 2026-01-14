import express from 'express';
import cors from 'cors';
import { getDb, addRequestLog } from './config-store.js';
import { upload } from './upload-handler.js';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- Management APIs ---

// Get all endpoints
app.get('/_manage/endpoints', async (req, res) => {
    const db = await getDb();
    res.json(db.data.endpoints);
});

// Create/Update endpoint
app.post('/_manage/endpoints', async (req, res) => {
    const db = await getDb();
    const newEndpoint = req.body;

    if (!newEndpoint.id) {
        newEndpoint.id = uuidv4();
    }

    const index = db.data.endpoints.findIndex(e => e.id === newEndpoint.id);
    if (index >= 0) {
        db.data.endpoints[index] = newEndpoint;
    } else {
        db.data.endpoints.push(newEndpoint);
    }
    await db.write();
    res.json(newEndpoint);
});

// Delete endpoint
app.delete('/_manage/endpoints/:id', async (req, res) => {
    const db = await getDb();
    db.data.endpoints = db.data.endpoints.filter(e => e.id !== req.params.id);
    await db.write();
    res.json({ success: true });
});

// Upload File
app.post('/_manage/upload', upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }
    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    res.json({ url: fileUrl, filename: req.file.filename });
});

// Get Uploaded Files List
// (Simple implementation: read directory)
import fs from 'fs';
app.get('/_manage/files', (req, res) => {
    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) {
        return res.json([]);
    }
    const files = fs.readdirSync(uploadDir).map(file => {
        return {
            name: file,
            url: `${req.protocol}://${req.get('host')}/uploads/${file}`
        };
    });
    res.json(files);
});

// Get Logs
app.get('/_manage/logs', async (req, res) => {
    const db = await getDb();
    res.json(db.data.requests);
});


// --- Dynamic Route Handler ---

app.use(async (req, res) => {
    // Skip management routes if they weren't caught (though they should be caught above)
    if (req.path.startsWith('/_manage/') || req.path.startsWith('/uploads/')) {
        return res.status(404).json({ error: 'Not Found' });
    }

    const db = await getDb();
    const matchedEndpoint = db.data.endpoints.find(e =>
        e.path === req.path && e.method === req.method && e.enabled !== false
    );

    // Initial Log Object
    const logEntry = {
        id: uuidv4(),
        timestamp: new Date().toISOString(),
        method: req.method,
        path: req.path,
        headers: req.headers,
        query: req.query,
        body: req.body,
        matched: !!matchedEndpoint
    };

    if (matchedEndpoint) {
        // Latency Simulation
        if (matchedEndpoint.delayMs > 0) {
            await new Promise(resolve => setTimeout(resolve, matchedEndpoint.delayMs));
        }

        // Status Code
        const status = matchedEndpoint.statusCode || 200;

        // Finalize Log
        logEntry.responseStatus = status;
        await addRequestLog(logEntry);

        res.status(status).json(matchedEndpoint.responseBody);
    } else {
        logEntry.responseStatus = 404;
        await addRequestLog(logEntry);
        res.status(404).json({ error: 'Endpoint not defined', path: req.path });
    }
});

// Error Handler
app.use((err, req, res, next) => {
    console.error("SERVER ERROR:", err);
    res.status(500).json({ error: err.message });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT} and http://0.0.0.0:${PORT}`);
});
