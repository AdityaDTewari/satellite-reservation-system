import express from 'express';
import reservationRouter from './routes/reservation.routes';

const app = express();
app.use(express.json());

app.get('/health', (_, res) => {
  res.json({ status: 'ok' });
});

app.use('/reservations', reservationRouter);

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => console.log(`Scheduler service running on port ${PORT}`));
