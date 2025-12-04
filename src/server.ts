import express from 'express';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
dotenv.config();
import authRoutes from './routes/auth.routes';
import { connectDB } from './config/db';
import { globalErrorHandler } from './middleware/globalError/globalErrorHandler';
import { globalRateLimiter } from './middleware/rateLimiting/rateLimiter.middleware';
import cors from 'cors';



const app = express();
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  methods: ['GET', 'POST'], // for now only GET and POST are allowed
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(globalRateLimiter)
app.use('/api/auth', authRoutes);

const PORT = process.env.PORT || 5000;

app.get('/', (req, res) => {
  res.send('Hello, World!');
});
app.use(globalErrorHandler)
connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on port http://localhost:${PORT}`));
  }).catch((err) => console.log(err));