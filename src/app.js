import cors from "cors";
import express from "express";
import { errorMiddleware } from "./middleware/error.middleware.js";
import GlobalRoutes from "./routes/index.js";

const app = express();


// Middleware;
app.use(cors());
app.use(express.json());



app.use("/api/v1", GlobalRoutes)

app.use(errorMiddleware)



export default app;