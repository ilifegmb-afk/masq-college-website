import express from "express";
import compression from "compression";
import cors from "cors";
import routes from "./routes/index.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

// Once hosted behind a proxy (Nginx, Render, a load balancer…), set TRUST_PROXY=1 in .env (the number of proxies in
// front), so req.ip is the visitor's own address: the contact form saves it and limits messages per address with it.
const trustProxy = Number(process.env.TRUST_PROXY);
if (trustProxy > 0) app.set("trust proxy", trustProxy);

// Sends responses gzip-compressed (JSON shrinks to a fraction), so the site's content arrives sooner.
// Express already adds ETags, so a response that has not changed comes back as a short "304 Not Modified".
app.use(compression());
app.use(cors());
app.use(express.json());

app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

export default app;
