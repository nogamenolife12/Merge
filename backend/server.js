import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { analyzeRisk } from './analyzer.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middlewares
app.use(cors());
app.use(express.json());

// Main Analyze Endpoint
app.post('/api/analyze', async (req, res) => {
  try {
    const { companyName, industry, companySize, tools } = req.body;
    
    // Simple Validation
    if (!companyName || !industry || !companySize) {
      return res.status(400).json({ 
        error: 'Bad Request', 
        message: 'Company Name, Industry, and Company Size are required fields.' 
      });
    }

    const results = await analyzeRisk({
      companyName,
      industry,
      companySize,
      tools: tools || []
    });

    return res.json(results);
  } catch (error) {
    console.error('Analysis error:', error);
    return res.status(500).json({ 
      error: 'Internal Server Error', 
      message: 'An error occurred while running the risk calculations.' 
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Merge backend server is running on port ${PORT}`);
});
