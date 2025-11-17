import Redlock from "redlock";
import redis from "./redis";

const redlock = new Redlock(
    [redis],
    {
        driftFactor: 0.01,
        retryCount: 3,
        retryDelay: 200,
        retryJitter: 200
    }
);

export default redlock;