import express from "express";
import cors from "cors";
import { companiesRouter } from "./routes/companies";
import { contactsRouter } from "./routes/contacts";
import { dealsRouter } from "./routes/deals";
import { tasksRouter } from "./routes/tasks";
import { dashboardRouter } from "./routes/dashboard";

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.use("/api/companies", companiesRouter);
app.use("/api/contacts", contactsRouter);
app.use("/api/deals", dealsRouter);
app.use("/api/tasks", tasksRouter);
app.use("/api/dashboard", dashboardRouter);

app.use(
  (err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
);

app.listen(PORT, () => {
  console.log(`Hypatia CRM API listening on http://localhost:${PORT}`);
});
