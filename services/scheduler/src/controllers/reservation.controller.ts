import { Request, Response } from "express";
import prisma from "../db/prisma";
import { error } from "console";

export const createReservation = async (req: Request, res: Response) => {
    try {
        const { satelliteId, groundStationId, userId, reservedStart, reservedEnd } = req.body;

        const conflict = await prisma.reservation.findFirst({
            where: {
                groundStationId,
                OR: [
                    {
                        reservedStart: { lt: new Date(reservedEnd) },
                        reservedEnd: { gt: new Date(reservedStart) }
                    }
                ]
            }
        });

        if (conflict) {
            return res.status(409).json({
                error: 'Time window conflict with an existing reservation',
                conflict
            });
        }

        const reservation = await prisma.reservation.create({
            data: {
                satelliteId,
                groundStationId,
                userId,
                reservedStart: new Date(reservedStart),
                reservedEnd: new Date(reservedEnd)
            }
        });

        res.json( { reservation });
    } catch (error: any) {
        res.status(500).json ({ error: error.message });
    }
};

export const getReservations = async (_: Request, res: Response) => {
    const reservations = await prisma.reservation.findMany();
    res.json({ reservations });
};

export const getReservationById = async (req: Request, res: Response) => {
    const id = req.params.id;
    if (!id) {
        return res.status(400).json({ error: 'Reservation ID is required' });
    }
    const reservation = await prisma.reservation.findUnique({
    where: { id }
  });
  res.json({ reservation });
};

export const updateReservation = async (req: Request, res: Response) => {
    const id = req.params.id;
    if (!id) {
        return res.status(400).json({ error: 'Reservation ID is required' });
    }
    const reservation = await prisma.reservation.update({
    where: { id },
    data: req.body
  });
  res.json({ reservation });
};

export const deleteReservation = async (req: Request, res: Response) => {
    const id = req.params.id;
    if (!id) {
        return res.status(400).json({ error: 'Reservation ID is required' });
    }
    await prisma.reservation.delete({
    where: { id }
  });
  res.json({ message: 'Reservation deleted' });
};
