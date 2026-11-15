const { generateChatReply } = require('../services/gemini.service');

const handleChat = async (req, res) => {
    try {
        const { message } = req.body;
        const hasilAI = await generateChatReply(message);

        return res.status(200).json({
            success: true,
            data: {
                reply: hasilAI.reply,
                ringkasan: hasilAI.ringkasan
            }
        });
    } catch (error) {
        console.error('Error pada chat.controller.js:', error.message);

        return res.status(502).json({
            success: false,
            message: 'Layanan AI sedang tidak tersedia atau gagal memproses permintaan. Silakan coba beberapa saat lagi.'
        });
    }
};

module.exports = {
    handleChat
};