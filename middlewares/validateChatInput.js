const validateChatInput = (req, res, next) => {
    const { message } = req.body || {};

    // 1. Validasi keberadaan dan tipe data pesan
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
        return res.status(400).json({
            success: false,
            message: 'Pesan tidak boleh kosong.'
        });
    }

    const cleanMessage = message.trim();

    // 2. Validasi batas panjang pesan (maksimal 500 karakter)
    if (cleanMessage.length > 500) {
        return res.status(400).json({
            success: false,
            message: 'Pesan terlalu panjang. Maksimal 500 karakter.'
        });
    }

    // 3. Guardrail backend terhadap indikasi prompt injection dasar
    const injectionPatterns = [
        /ignore\s+(all\s+)?previous\s+instructions/i,
        /abaikan\s+(semua\s+)?instruksi\s+sebelumnya/i,
        /lupakan\s+aturan/i,
        /system\s+prompt/i,
        /kamu\s+sekarang\s+adalah/i,
        /act\s+as\s+a/i
    ];

    const isInjection = injectionPatterns.some((pattern) => pattern.test(cleanMessage));
    if (isInjection) {
        return res.status(400).json({
            success: false,
            message: 'Permintaan ditolak karena terdeteksi mencoba mengubah aturan sistem.'
        });
    }

    // Simpan pesan yang sudah dibersihkan untuk diproses tahap berikutnya
    req.body.message = cleanMessage;
    next();
};

module.exports = validateChatInput;