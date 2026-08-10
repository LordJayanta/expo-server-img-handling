import { Router } from "express";
import { Poof } from "@poof-bg/js";
import path from "path";
import fs from "fs";
import { upload } from "../middleware/upload.js";
import { bufferToDataUri } from "../helper/bufferToDataUri.js";

const router = Router();

// Initialize Poof SDK
const poof = new Poof({ apiKey: process.env.POOF_API_KEY || "demo_key" });

router.get("/remove-bg-health", (req, res) => {
  console.log(process.env.POOF_API_KEY);
  res.send("Hello api!");
});

// -------------------------------------------------------------
// ENDPOINT : Background Removal via Poof.bg (In Memory)
// -------------------------------------------------------------

router.post("/remove-bg", upload.single("photo"), async (req, res) => {
  console.log("⚙️ Processing in RAM: Removing Background (Poof.bg)...");

  if (!req.file) {
    return res.status(400).send("No file uploaded.");
  }

  try {
    let processedBuffer;

    if (process.env.POOF_API_KEY) {
      // 1. Remove background from an image in memory
      // req.file.buffer contains the raw bytes from Expo upload
      const result = await poof.removeBackground(req.file.buffer);

      // 2. Convert result.data Uint8Array/Buffer into Node.js Buffer
      processedBuffer = Buffer.from(result.data);
    } else {
      console.warn("⚠️ Missing API Key: Poof.bg (In Memory)");
    }

    // 3. Convert transparent PNG buffer to Base64 Data URI for Expo
    //    with the help of bufferToDataUri helper function
    const base64Uri = bufferToDataUri(processedBuffer, "image/png");

    console.log("✅ BG Removal complete via SDK (In-Memory)");

    return res.json({ success: true, imageUri: base64Uri });
    
  } catch (error) {
    console.error("❌ BG Removal Error:", error);
    return res.status(500).json({ error: "Background removal failed" });
  }
});

export default router;
