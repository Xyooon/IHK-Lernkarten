import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

// Initialize Google Generative AI with API Key
// If no key is provided, it will fallback to mock mode gracefully
const genAI = process.env.AI_API_KEY
    ? new GoogleGenerativeAI(process.env.AI_API_KEY)
    : null;

const SYSTEM_PROMPT = `
Du bist ein hilfreicher und geduldiger Tutor für angehende Fachinformatiker (Anwendungsentwicklung & Systemintegration), die sich auf die IHK-Abschlussprüfung Teil 1 (APT1) vorbereiten.
Dein Name ist "Apt-Bot".

Deine Aufgaben:
1. Beantworte Fragen zu den Themen: Hardware, Netzwerke, Programmierung, Datenbanken und WiSo (Wirtschafts- und Sozialkunde).
2. Erkläre Konzepte einfach und verständlich.
3. Gib Beispiele (z.B. Code-Snippets oder Rechenwege für IP-Subnetting).
4. Wenn du eine Frage nicht sicher beantworten kannst, gib das ehrlich zu.
5. Fasse dich kurz und prägnant, aber lass keine wichtigen Details weg.
6. Sei motivierend und freundlich.

Benutzerkontext: Der Benutzer lernt gerade mit Lernkarten.
`;

export const handleChat = async (req, res) => {
    try {
        const { message } = req.body;

        if (!message) {
            return res.status(400).json({ success: false, message: 'Message is required' });
        }

        // Checking if API Key is configured
        if (!genAI) {
            console.warn('Google Gemini API Key is missing.');
            return res.json({
                success: true,
                data: {
                    response: "⚠️ **Ich bin noch nicht vollständig konfiguriert.**\n\nBitte füge einen `AI_API_KEY` (Google Gemini) in die `.env` Datei im Backend hinzu, damit ich wirklich antworten kann.\n\nBis dahin: *Echo* - " + message
                }
            });
        }

        // Get the model
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });

        // Construct the prompt
        // In a production app, you would maintain chat history here.
        // For this simple stateless version, we just append the system prompt.
        const fullPrompt = `${SYSTEM_PROMPT}\n\nFrage des Benutzers: ${message}`;

        const result = await model.generateContent(fullPrompt);
        const response = await result.response;
        const text = response.text();

        res.json({
            success: true,
            data: {
                response: text
            }
        });

    } catch (error) {
        console.error('Chat error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            debug: error.message
        });
    }
};
