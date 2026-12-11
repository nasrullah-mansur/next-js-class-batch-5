import cors from "cors";
import express from "express";
import GlobalRoutes from "./routes/index.js";

const app = express();


// Middleware;
app.use(cors());
app.use(express.json());



app.use("/api/v1", GlobalRoutes)



export default app;