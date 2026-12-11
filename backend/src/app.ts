import express from "express";
import compression from "compression";
import cors from "cors";
import routes from "./routes/index.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

// Sends responses gzip-compressed (JSON shrinks to a fraction), so the site's content arrives sooner.
// Express already adds ETags, so a response that has not changed comes back as a short "304 Not Modified".
app.use(compression());
app.use(cors());
app.use(express.json());

app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

export default app;
