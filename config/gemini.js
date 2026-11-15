const dns = require('dns');
dns.setDefaultResultOrder('ipv4first');

require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

if (!process.env.GEMINI_API_KEY) {
    console.warn('PERINGATAN: GEMINI_API_KEY belum diatur di dalam file .env');
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

module.exports = genAI;