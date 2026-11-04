const logger = (req, res, next) => {
    const timestamp = new Date().toLocaleString('id-ID');
    const method = req.method;
    const path = req.originalUrl;

    res.on('finish', () => {
        const status = res.statusCode;
        console.log(`[${timestamp}] ${method} ${path} | Status: ${status}`);
    });

    next();
};

module.exports = logger;