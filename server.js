import { Hono } from "hono";
import dotenv from "dotenv";
import mongoose from "mongoose";
import employeRouter from "./routes/EmployeRouters.js";

dotenv.config();
const app = new Hono();
// app.use(Hono.json());

// Routes
app.get("/", (c) => c.text("Welcome to Hono.js Register API"));
app.route("/api/employ", employeRouter);

const PORT = Number(process.env.PORT) || 6000;

// MongoDB connect + Server start
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");

    try {
      Bun.serve({
        fetch: app.fetch,
        port: PORT,
      });
      console.log(`Server started on port ${PORT}`);
    } catch (err) {
      console.error("Server failed to start:", err.message);
    }
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
  });


