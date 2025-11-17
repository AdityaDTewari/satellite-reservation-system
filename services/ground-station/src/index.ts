import express from "express";

import prisma from "./db/prisma";

const app = express();
app.use(express.json());

const PORT = 3001;

app.get('/health', (req, res) => {
    res.json({ status: "ok"})
}); // health

app.post('/ground-stations', async (req, res) => {
    try {
        const { name, location, antennas, supportedFrequencies } = req.body;
        const newGS = await prisma.groundStation.create({
            data: { name, location, antennas, supportedFrequencies },
        });
        res.status(201).json({ groundStation: newGS });
    } catch (err) {
        if (err instanceof Error) {
            res.status(500).json({ error: err.message });
        } else {
            res.status(500).json({ error: 'Unknown error' });
        }
    }
}); // create new ground station

app.get('/ground-stations', async (req, res) => {
    try {
        const gsList = await prisma.groundStation.findMany();
        res.json({ groundStations: gsList });
    } catch (err) {
        if (err instanceof Error) {
            res.status(500).json({ error: err.message });
        } else {
            res.status(500).json({ error: 'Unknown error' });
        }
    }
}); // get all ground stations

app.get('/ground-stations/:id', async (req, res) => {
  try {
    const gs = await prisma.groundStation.findUnique({
      where: { id: req.params.id },
    });
    if (!gs) return res.status(404).json({ error: 'Ground Station not found' });
    res.json({ groundStation: gs });
  } catch (err) {
    if (err instanceof Error) {
      res.status(500).json({ error: err.message });
    } else {
      res.status(500).json({ error: 'Unknown error' });
    }
  }
}); // get ground station by id

app.put('/ground-stations/:id', async (req, res) => {
  try {
    const { name, location, antennas, supportedFrequencies } = req.body;
    const updatedGS = await prisma.groundStation.update({
      where: { id: req.params.id },
      data: { name, location, antennas, supportedFrequencies },
    });
    res.json({ groundStation: updatedGS });
  } catch (err) {
    if (err instanceof Error) {
      res.status(500).json({ error: err.message });
    } else {
      res.status(500).json({ error: 'Unknown error' });
    }
  }
}); // update ground station

app.delete('/ground-stations/:id', async (req, res) => {
  try {
    await prisma.groundStation.delete({
      where: { id: req.params.id },
    });
    res.json({ message: 'Ground Station deleted successfully' });
  } catch (err) {
    if (err instanceof Error) {
      res.status(500).json({ error: err.message });
    } else {
      res.status(500).json({ error: 'Unknown error' });
    }
  }
}); // delete ground station by id



// ---------------------------- PASS WINDOW -----------------------------------
app.post('/pass-windows', async (req, res) => {
  try {
    const { satelliteId, groundStationId, startTime, endTime } = req.body;

    if (!satelliteId || !groundStationId || !startTime || !endTime) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const newPW = await prisma.passWindow.create({
      data: {
        satelliteId,
        groundStationId,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
      },
    });

    res.status(201).json({ passWindow: newPW });
  } catch (err) {
    if (err instanceof Error) res.status(500).json({ error: err.message });
    else res.status(500).json({ error: 'Unknown error' });
  }
}); // create pass window

app.get('/pass-windows', async (req, res) => {
  try {
    const { satelliteId, groundStationId } = req.query;

    const filters: any = {};
    if (satelliteId) filters.satelliteId = satelliteId;
    if (groundStationId) filters.groundStationId = groundStationId;

    const passWindows = await prisma.passWindow.findMany({
      where: filters,
    });

    res.json({ passWindows });
  } catch (err) {
    if (err instanceof Error) res.status(500).json({ error: err.message });
    else res.status(500).json({ error: 'Unknown error' });
  }
}); // get all pass windows






app.listen(PORT, () => {
    console.log(`Ground Station Service running on http://localhost:${PORT}`)
})