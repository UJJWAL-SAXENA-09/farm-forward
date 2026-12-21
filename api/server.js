const express = require('express');
const path = require('node:path');
const fs = require('node:fs');
const morgan = require('morgan');
const dotenv = require('dotenv');
const connectDb = require('./config/db');

const testRoutes = require('./routes/testRoutes');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const predictionRoutes = require('./routes/predictionRoutes');

dotenv.config();

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '32kb' }));
app.use(morgan('dev'));

app.use('/api/v1/test', testRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/user', userRoutes);
app.use('/api/v1/prediction', predictionRoutes);
app.use('/api', (_req, res) => res.status(404).json({ success: false, message: 'API route not found.' }));

const webDirectory = path.resolve(__dirname, '../web/dist');
const indexFile = path.join(webDirectory, 'index.html');
if (fs.existsSync(indexFile)) {
  app.use(express.static(webDirectory));
  app.get('*', (_req, res) => res.sendFile(indexFile));
}

const port = Number(process.env.PORT) || 5050;
connectDb()
  .then(() => app.listen(port, '0.0.0.0', () => console.log(`Farm Forward listening on port ${port}`)))
  .catch((error) => {
    console.error(`Unable to start Farm Forward: ${error.message}`);
    process.exitCode = 1;
  });
