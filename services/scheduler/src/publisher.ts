import amqp from 'amqplib';
import dotenv from 'dotenv';
dotenv.config();

let channel: amqp.Channel | null = null;

export const connectRabbitMQ = async (): Promise<amqp.Channel> => {
    if (channel)
            return channel; // reusing channel
    
    const url = process.env.RABBITMQ_URL!;
    try {
        const connection = await amqp.connect(url);
        channel = await connection.createChannel();

        await channel.assertExchange('reservations', 'fanout', { durable: true });
        console.log('Connection to RabbitMQ and exchnage created');
        return channel;
    } catch (err) {
        console.error('Rabbit connection error:', err);
        throw err;
    }
};

export const publishReservationCreated = async (reservation: any) => {
    if (!channel)
        await connectRabbitMQ();
    channel!.publish('reservations', '', Buffer.from(JSON.stringify(reservation)));
    console.log('Reservation event published:', reservation.id);
};
