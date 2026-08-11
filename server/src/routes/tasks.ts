import { Router } from "express";
import { prisma } from "../prisma";
import { asyncHandler } from "../asyncHandler";
import { TASK_STATUSES } from "../constants";

export const tasksRouter = Router();

tasksRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const { status, companyId, contactId, dealId } = req.query;
    const tasks = await prisma.task.findMany({
      where: {
        status: status ? String(status) : undefined,
        companyId: companyId ? String(companyId) : undefined,
        contactId: contactId ? String(contactId) : undefined,
        dealId: dealId ? String(dealId) : undefined,
      },
      include: { company: true, contact: true, deal: true },
      orderBy: [{ status: "asc" }, { dueDate: "asc" }],
    });
    res.json(tasks);
  })
);

tasksRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const { title, description, dueDate, status, companyId, contactId, dealId } =
      req.body;
    if (!title) return res.status(400).json({ error: "title is required" });
    if (status && !TASK_STATUSES.includes(status))
      return res.status(400).json({ error: `status must be one of ${TASK_STATUSES.join(", ")}` });
    const task = await prisma.task.create({
      data: {
        title,
        description,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        status,
        companyId,
        contactId,
        dealId,
      },
    });
    res.status(201).json(task);
  })
);

tasksRouter.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const { title, description, dueDate, status, companyId, contactId, dealId } =
      req.body;
    if (status && !TASK_STATUSES.includes(status))
      return res.status(400).json({ error: `status must be one of ${TASK_STATUSES.join(", ")}` });
    const task = await prisma.task.update({
      where: { id: req.params.id },
      data: {
        title,
        description,
        dueDate: dueDate ? new Date(dueDate) : dueDate === null ? null : undefined,
        status,
        companyId,
        contactId,
        dealId,
      },
    });
    res.json(task);
  })
);

tasksRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    await prisma.task.delete({ where: { id: req.params.id } });
    res.status(204).send();
  })
);
