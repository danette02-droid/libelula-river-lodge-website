import { Router } from "express";
import { prisma } from "../prisma";
import { asyncHandler } from "../asyncHandler";
import { DEAL_STAGES } from "../constants";

export const dealsRouter = Router();

dealsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const { stage, companyId } = req.query;
    const deals = await prisma.deal.findMany({
      where: {
        stage: stage ? String(stage) : undefined,
        companyId: companyId ? String(companyId) : undefined,
      },
      include: { company: true, contact: true },
      orderBy: { updatedAt: "desc" },
    });
    res.json(deals);
  })
);

dealsRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const deal = await prisma.deal.findUnique({
      where: { id: req.params.id },
      include: { company: true, contact: true, tasks: true },
    });
    if (!deal) return res.status(404).json({ error: "Deal not found" });
    res.json(deal);
  })
);

dealsRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const {
      title,
      stage,
      value,
      probability,
      expectedCloseDate,
      notes,
      companyId,
      contactId,
    } = req.body;
    if (!title) return res.status(400).json({ error: "title is required" });
    if (stage && !DEAL_STAGES.includes(stage))
      return res.status(400).json({ error: `stage must be one of ${DEAL_STAGES.join(", ")}` });
    const deal = await prisma.deal.create({
      data: {
        title,
        stage,
        value: value !== undefined ? Number(value) : undefined,
        probability: probability !== undefined ? Number(probability) : undefined,
        expectedCloseDate: expectedCloseDate
          ? new Date(expectedCloseDate)
          : undefined,
        notes,
        companyId,
        contactId,
      },
    });
    res.status(201).json(deal);
  })
);

dealsRouter.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const {
      title,
      stage,
      value,
      probability,
      expectedCloseDate,
      notes,
      companyId,
      contactId,
    } = req.body;
    if (stage && !DEAL_STAGES.includes(stage))
      return res.status(400).json({ error: `stage must be one of ${DEAL_STAGES.join(", ")}` });
    const deal = await prisma.deal.update({
      where: { id: req.params.id },
      data: {
        title,
        stage,
        value: value !== undefined ? Number(value) : undefined,
        probability: probability !== undefined ? Number(probability) : undefined,
        expectedCloseDate: expectedCloseDate
          ? new Date(expectedCloseDate)
          : expectedCloseDate === null
          ? null
          : undefined,
        notes,
        companyId,
        contactId,
      },
    });
    res.json(deal);
  })
);

dealsRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    await prisma.deal.delete({ where: { id: req.params.id } });
    res.status(204).send();
  })
);
