import { Router } from "express";
import { prisma } from "../prisma";
import { asyncHandler } from "../asyncHandler";

export const contactsRouter = Router();

contactsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const { search, companyId } = req.query;
    const contacts = await prisma.contact.findMany({
      where: {
        companyId: companyId ? String(companyId) : undefined,
        OR: search
          ? [
              { firstName: { contains: String(search) } },
              { lastName: { contains: String(search) } },
              { email: { contains: String(search) } },
            ]
          : undefined,
      },
      include: { company: true },
      orderBy: { createdAt: "desc" },
    });
    res.json(contacts);
  })
);

contactsRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const contact = await prisma.contact.findUnique({
      where: { id: req.params.id },
      include: {
        company: true,
        deals: true,
        tasks: { orderBy: { dueDate: "asc" } },
      },
    });
    if (!contact) return res.status(404).json({ error: "Contact not found" });
    res.json(contact);
  })
);

contactsRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const { firstName, lastName, email, phone, jobTitle, notes, companyId } =
      req.body;
    if (!firstName || !lastName)
      return res
        .status(400)
        .json({ error: "firstName and lastName are required" });
    const contact = await prisma.contact.create({
      data: { firstName, lastName, email, phone, jobTitle, notes, companyId },
    });
    res.status(201).json(contact);
  })
);

contactsRouter.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const { firstName, lastName, email, phone, jobTitle, notes, companyId } =
      req.body;
    const contact = await prisma.contact.update({
      where: { id: req.params.id },
      data: { firstName, lastName, email, phone, jobTitle, notes, companyId },
    });
    res.json(contact);
  })
);

contactsRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    await prisma.contact.delete({ where: { id: req.params.id } });
    res.status(204).send();
  })
);
