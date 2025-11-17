import express from "express";
import pool from "./db/client";
import prisma from "./db/prisma";
import { error } from "console";

const app = express();
app.use(express.json());

app.get("/health", (req, res) => {
    res.json({ status: "ok" });
}); // health check for microservices

app.get("/db-test", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");
        res.json({ time: result.rows[0] });
    } catch (err) {
        console.log(err);
        res.status(500).json( { error: "DB error " });
    }
}); // test db connection

// app.get("/satellites/test", async (req, res) => {
//     try {
//         const satellites = await prisma.satellite.findMany();
//         res.json({ satellites });
//     } catch (err) {
//         console.error(err);
//         res.status(500).json({ error: "database read failed"});
//     }
// }); // prisma read test

app.get("/satellites", async (req, res) => {
    try {
        const satellites = await prisma.satellite.findMany();
        res.json({ satellites });
    } catch (err) {
        if (err instanceof Error) {
            res.status(500).json({ error: err.message });
        } else {
            res.status(500).json({ error: "unkown error "});
        }
    }
}); // get all satellites

app.get("/satellites/:id", async (req, res) => {
    try {
        const satellite = await prisma.satellite.findUnique({
            where: { id: req.params.id },
        })

        if (!satellite)
            return res.status(404).json({ error: "Satellite not found "});
        res.json({ satellite });
    } catch(err) {
        if (err instanceof Error) {
            res.status(500).json({ error: err.message });
        } else {
            res.status(500).json({ error: "unkown error "});
        }
    }
}); // get satellite by id

app.post('/satellites', async (req, res) => {
  try {
    const { name, orbitalSlot, frequencyBand, tle_orbit_data, operator } = req.body;

    if (!name || !orbitalSlot || !frequencyBand || !tle_orbit_data || !operator) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const newSat = await prisma.satellite.create({
      data: { name, orbitalSlot, frequencyBand, tle_orbit_data, operator },
    });

    return res.status(201).json({ satellite: newSat }); // use return to avoid falling through

  } catch (err) {
    // Only one response here as well
    if (err instanceof Error) return res.status(500).json({ error: err.message });
    return res.status(500).json({ error: 'Unknown error' });
  }
}); // add new satellite

app.put("/satellites/:id", async (req, res) => {
    try {
        const { name, orbitalSlot, frequencyBand, tle_orbit_data, operator } = req.body;
        const updatedSatellite = await prisma.satellite.update({
            where: { id: req.params.id },
            data: { name, orbitalSlot, frequencyBand, tle_orbit_data, operator },
        });
        res.json({ satellite: updatedSatellite });
    } catch (err) {
        if (err instanceof Error) {
            res.status(500).json({ error: err.message });
        } else {
            res.status(500).json({ error: "unkown error "});
        }
    }
}); // update satellite

app.delete("/satellites/:id", async (req, res) => {
    try {
        await prisma.satellite.delete({
            where: { id: req.params.id },
        });
        res.json({ message: "satellite deleted successfully" });
    } catch (err) {
        if (err instanceof Error) {
            res.status(500).json({ error: err.message });
        } else {
            res.status(500).json({ error: "unkown error "});
        }
    }
}); // delete satellite

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Satellite Metadata Service running on port ${PORT}`)
})