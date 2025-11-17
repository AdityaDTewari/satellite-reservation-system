import { Request, Response } from "express";
import prisma from "../db/prisma";
import redlock from "../db/redlock";
import { publishReservationCreated } from "../publisher";

import axios from "axios";

const SAT_SERVICE_URL = "http://localhost:3000";
const GS_SERVICE_URL = "http://localhost:3001";

export const createReservation = async (req: Request, res: Response) => {
    try {
        const { satelliteId, groundStationId, userId, reservedStart, reservedEnd } = req.body;
        // Validate required fields
        if (!satelliteId || !groundStationId || !userId || !reservedStart || !reservedEnd) {
            return res.status(400).json({ error: "Missing required reservation fields" });
        }

        // validate satellite exists
        try {
            const satResp = await axios.get(`${SAT_SERVICE_URL}/satellites/${satelliteId}`);
            if (!satResp.data.satellite) {
                return res.status(404).json({ error: "Satellite not found" });
            }
        } catch (err) {
            if (err instanceof Error)
                return res.status(502).json({ error: "Satellite service unavailable", details: err.message });
            else 
                return res.status(500).json({ error: 'Unknown error' });
        }

        // validate ground station
        try {
            const gsResp = await axios.get(`${GS_SERVICE_URL}/ground-stations/${groundStationId}`);
            if (!gsResp.data.groundStation) {
                return res.status(404).json({ error: "Ground Station not found" });
            }
        } catch (err) {
            if (err instanceof Error)
                return res.status(502).json({ error: "Ground Station service unavailable", details: err.message });
            else 
                return res.status(500).json({ error: 'Unknown error' });
        }

        const resStart = new Date(reservedStart).getTime();
        const resEnd = new Date(reservedEnd).getTime();

        // fetch passwindows for current satellite and ground station
        let passWindows: any[] = [];
        try {
            const pwResp = await axios.get(`${GS_SERVICE_URL}/pass-windows`, {
                params: { satelliteId, groundStationId },
            });
            passWindows = pwResp.data.passWindows;
        } catch (err) {
            if (err instanceof Error)
                return res.status(502).json({ error: "Failed to fetch pass windows", details: err.message });
            else 
                return res.status(500).json({ error: 'Unknown error' });
        }


        // check if reservation window falls within passwindow
        const isWithinPassWindow = passWindows.some(pw => {
            const pwStart = new Date(pw.startTime).getTime();
            const pwEnd = new Date(pw.endTime).getTime();
            return resStart >= pwStart && resEnd <= pwEnd;
        });

        if (!isWithinPassWindow) {
            return res.status(400).json({ error: "Requested reservation time does not fall within any valid satellite pass window" });
        }

        // accquire lock before conflict check and creation
        const lockKey = `locks:groundStation:${groundStationId}`;

        try {
            const lock = await redlock.acquire([lockKey], 5000);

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

            // create reservation
            const reservation = await prisma.reservation.create({
                data: {
                    satelliteId,
                    groundStationId,
                    userId,
                    reservedStart: new Date(reservedStart),
                    reservedEnd: new Date(reservedEnd),
                    status: "CONFIRMED"
                }
            });

            try {
                await publishReservationCreated(reservation);
            } catch (err) {
                console.error("Failed to publish reservation event:", err);
            }
            
            res.status(201).json( { reservation });

        } catch (err) {
            console.log("Lock acquisition failed:", err);
            return res.status(503).json({ error: "Could not acquire lock, please try again" });
        }
    } catch (error: any) {
        if (axios.isAxiosError(error)) {
            // If Satellite/Ground Station service call fails
            return res.status(502).json({ error: "Dependent service error", details: error.message });
        }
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
