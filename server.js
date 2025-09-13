// Import des modules nécessaires
require('dotenv').config();
const express = require('express');
const fetch = require('node-fetch'); 
const path = require('path');

// Initialisation de l'application Express
const app = express();
app.use(express.json());

// --- CONFIGURATION POUR GROQ ---
const PORT = process.env.PORT || 3000;
const GROQ_API_KEY = process.env.GROQ_API_KEY; 
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'; 

// --- ROUTES ---
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.post('/api/chat', async (req, res) => {
    const userQuery = req.body.query;

    if (!GROQ_API_KEY) {
        return res.status(500).json({ reply: "Erreur serveur : La clé API GROQ n'est pas configurée." });
    }
    if (!userQuery) {
        return res.status(400).json({ reply: "Erreur : La question est vide." });
    }

    try {
        const response = await fetch(GROQ_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${GROQ_API_KEY}`
            },
            body: JSON.stringify({
                // CORRECTION FINALE : On utilise le modèle trouvé sur leur site.
                model: 'openai/gpt-oss-20b', 
                messages: [
                    { role: 'system', content: 'Tu es Avocabot, un expert amical et concis sur le régime cétogène. Tes réponses sont utiles, directes et toujours avec une touche positive. Utilise l\'émoji 🥑 quand c\'est pertinent.' },
                    { role: 'user', content: userQuery }
                ],
                max_tokens: 150,
                temperature: 0.7
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            console.error('Erreur de l\'API externe:', errorData);
            throw new Error(`Erreur de l'API externe: ${response.statusText}`);
        }

        const data = await response.json();
        const botReply = data.choices[0].message.content.trim();

        res.json({ reply: botReply });

    } catch (error) {
        console.error('Erreur interne du serveur:', error);
        res.status(500).json({ reply: "Désolé, je rencontre un problème technique pour répondre." });
    }
});

// --- DÉMARRAGE DU SERVEUR ---
app.listen(PORT, () => {
    console.log(`🚀 Le serveur Avocabot est lancé sur http://localhost:${PORT}`);
});