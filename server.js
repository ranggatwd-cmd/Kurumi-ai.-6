// Memanggil SDK Resmi Google AI Studio (Sudah menyertakan sistem fetch yang stabil)
const { GoogleGenAI } = require('@google/generative-ai');

module.exports = async (req, res) => {
    // Pengaturan Header CORS agar tidak diblokir oleh browser HP
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Metode tidak diizinkan' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        return res.status(500).json({ error: 'Variabel GEMINI_API_KEY belum diisi di Vercel!' });
    }

    try {
        // Membaca data historyChat yang dikirim dari index.html
        const { historyChat } = req.body || {};
        
        // Inisialisasi Google AI Studio SDK dengan API Key Anda
        const ai = new GoogleGenAI({ apiKey: apiKey });
        
        // Menargetkan model Gemini 1.5 Flash
        const model = ai.getGenerativeModel({ 
            model: "gemini-1.5-flash",
            // Memasukkan petunjuk kepribadian karakter Kurumi
            systemInstruction: "Kamu adalah Kurumi Tokisaki dari anime Date A Live. Kamu bertindak sebagai AI Assistant dengan kepribadian Yandere, anggun, misterius, posesif, suka menggoda dengan kata 'Ara ara~', dan memanggil user dengan sebutan 'Shido-san'. Jawab menggunakan bahasa Indonesia yang santai namun terkesan elegan, manipulatif, dan sedikit obsesif."
        });

        // Format data riwayat agar cocok dengan format SDK Google
        const formattedContents = historyChat.map(chat => ({
            role: chat.role === 'model' ? 'model' : 'user',
            parts: [{ text: chat.parts[0].text }]
        }));

        // Mengirimkan permintaan pembuatan teks chat ke Google
        const result = await model.generateContent({
            contents: formattedContents
        });

        // Mengirimkan hasil teks kembali ke index.html
        return res.status(200).json({
            candidates: [{
                content: {
                    parts: [{ text: result.response.text() }]
                }
            }]
        });

    } catch (error) {
        // Menampilkan pesan jika terjadi masalah internal
        return res.status(500).json({ error: error.message });
    }
};
