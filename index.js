require('dotenv').config();
const express = require('express');
const axios = require('axios');
const { google } = require('googleapis');
const mailparser = require('mailparser');
const pdfParse = require('pdf-parse');
const { OpenAI } = require('openai');
const prisma = require('./prisma/db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
  res.send('Parse Mailing API');
});

app.post('/emails', async (req, res) => {
  try {
    const { from, to, subject, body, attachments } = req.body;
    const email = await prisma.email.create({
      data: { from, to, subject, body, attachments: attachments || [] }
    });
    res.json(email);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/emails', async (req, res) => {
  try {
    const emails = await prisma.email.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(emails);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;