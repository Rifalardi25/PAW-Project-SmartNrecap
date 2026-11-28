const express = require('express');
const path = require('path');
const logger = require('./middlewares/logger'); 

const apiRoutes = require('./routes/api');
const webRoutes = require('./routes/web');
const chatRoutes = require('./routes/chatRoutes');

const app = express();
const PORT = process.env.PORT || 5173;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Logger
app.use(logger);

// Body Parser 
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rute Aplikasi
app.use('/api', apiRoutes);
app.use('/', chatRoutes);
app.use('/', webRoutes);

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server Express berhasil menyala. Akses di http://localhost:${PORT}`);
    });
}

module.exports = app;