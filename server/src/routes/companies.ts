import { Router } from "express";
import { prisma } from "../prisma";
import { asyncHandler } from "../asyncHandler";

export const companiesRouter = Router();

companiesRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const { search } = req.query;
    const companies = await prisma.company.findMany({
      where: search
        ? { name: { contains: String(search) } }
        : undefined,
      include: {
        _count: { select: { contacts: true, deals: true } },
      },
      orderBy: { name: "asc" },
    });
    res.json(companies);
  })
);

companiesRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const company = await prisma.company.findUnique({
      where: { id: req.params.id },
      include: {
        contacts: true,
        deals: true,
        tasks: { orderBy: { dueDate: "asc" } },
      },
    });
    if (!company) return res.status(404).json({ error: "Company not found" });
    res.json(company);
  })
);

companiesRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const { name, industry, website, phone, address, notes } = req.body;
    if (!name) return res.status(400).json({ error: "name is required" });
    const company = await prisma.company.create({
      data: { name, industry, website, phone, address, notes },
    });
    res.status(201).json(company);
  })
);

companiesRouter.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const { name, industry, website, phone, address, notes } = req.body;
    const company = await prisma.company.update({
      where: { id: req.params.id },
      data: { name, industry, website, phone, address, notes },
    });
    res.json(company);
  })
);

companiesRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    await prisma.company.delete({ where: { id: req.params.id } });
    res.status(204).send();
  })
);
