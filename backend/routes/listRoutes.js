
import express from "express";
import multer from "multer";
import { uploadCSV, getAgentsWithLeads } from "../controllers/listController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

router.post("/upload", protect, upload.single("file"), uploadCSV);
router.get("/", protect, getAgentsWithLeads);

export default router;
