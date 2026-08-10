import "dotenv/config";
import express from "express";
import cors from "cors";
import apiRouter from "./router/remove-bg.router.js";

const app = express();
const port = 3000;

app.use(express.json());
app.use(cors());
app.use('/', express.static('public'));
app.use('/api', apiRouter);


app.get("/", (req, res) => {
    res.send("Hello server!");
});

app.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`);
});