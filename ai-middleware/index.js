import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fetch from 'node-fetch';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3002;

// Enable CORS for all routes (to be restricted later)
app.use(cors());

// Parse JSON bodies with increased limit for large documents
app.use(express.json({ limit: '50mb' }));

app.post('/api/analyze', async (req, res) => {
  try {
    const { contents, generationConfig } = req.body;
    
    if (!contents || !contents[0] || !contents[0].parts) {
      return res.status(400).json({ error: { message: "Invalid payload format. Expected { contents: [{ parts }] }" } });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: { message: "Server configuration error: Gemini API key missing." } });
    }

    const geminiRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents,
        generationConfig: generationConfig || { responseMimeType: "application/json" }
      })
    });

    const geminiData = await geminiRes.json();
    
    if (!geminiRes.ok) {
      return res.status(geminiRes.status).json(geminiData);
    }

    res.json(geminiData);
  } catch (err) {
    console.error("Analysis proxy error:", err);
    res.status(500).json({ error: { message: err.message || "Internal server error" } });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'ai-middleware' });
});

// Start the server (for local development)
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`AI Middleware running on http://localhost:${PORT}`);
  });
}

// Export the Express app for Vercel Serverless Functions
export default app;
