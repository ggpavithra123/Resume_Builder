import express from "express";
import cors from "cors";
import "dotenv/config";
import connectDB from "./configs/db.js";
import userRouter from "./routes/userRoutes.js";
import resumeRouter from "./routes/resumeRoutes.js";
import aiRouter from "./routes/aiRoutes.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Database connection
await connectDB()

// CORS configuration
const corsOptions = {
  origin: "https://resume-builder-opal-tau.vercel.app", // allow only this URL
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true // if you want to allow cookies
};

app.use(cors(corsOptions));
app.use(express.json());

app.get('/', (req, res) => res.send("Server is live..."));
app.use('/api/users', userRouter);
app.use('/api/resumes', resumeRouter);
app.use('/api/ai', aiRouter);

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
