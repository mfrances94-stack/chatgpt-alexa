const express = require("express");
const bodyParser = require("body-parser");
const axios = require("axios");

const app = express();
app.use(bodyParser.json());

const PORT = process.env.PORT || 3000;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY; // tu clave de OpenAI
const MY_SECRET_KEY = process.env.MY_SECRET_KEY;   // clave secreta para Alexa

app.post("/ask", async (req, res) => {
    // Validación de seguridad
    if (req.headers["x-api-key"] !== MY_SECRET_KEY) {
        return res.status(403).json({ error: "Unauthorized" });
    }

    const prompt = req.body.prompt || "";
    if (!prompt) return res.json({ response: "No se ha recibido ninguna pregunta." });

    try {
        const response = await axios.post(
            "https://api.openai.com/v1/chat/completions",
            {
                model: "gpt-3.5-turbo",
                messages: [{ role: "user", content: prompt }]
            },
            {
                headers: {
                    "Authorization": `Bearer ${OPENAI_API_KEY}`,
                    "Content-Type": "application/json"
                }
            }
        );

        const reply = response.data.choices[0].message.content;
        res.json({ response: reply });

    } catch (error) {
        console.error(error.message);
        res.json({ response: "Ha ocurrido un error al consultar ChatGPT." });
    }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
