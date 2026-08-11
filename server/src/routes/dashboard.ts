import { Router } from "express";
import { prisma } from "../prisma";
import { asyncHandler } from "../asyncHandler";

export const dashboardRouter = Router();

const OPEN_STAGES = ["LEAD", "QUALIFIED", "PROPOSAL", "NEGOTIATION"] as const;

dashboardRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const [dealsByStage, openDeals, wonDeals, lostDeals, companyCount, contactCount] =
      await Promise.all([
        prisma.deal.groupBy({
          by: ["stage"],
          _sum: { value: true },
          _count: { _all: true },
        }),
        prisma.deal.aggregate({
          where: { stage: { in: [...OPEN_STAGES] } },
          _sum: { value: true },
          _count: { _all: true },
        }),
        prisma.deal.aggregate({
          where: { stage: "WON" },
          _sum: { value: true },
          _count: { _all: true },
        }),
        prisma.deal.aggregate({
          where: { stage: "LOST" },
          _sum: { value: true },
          _count: { _all: true },
        }),
        prisma.company.count(),
        prisma.contact.count(),
      ]);

    const upcomingTasks = await prisma.task.findMany({
      where: { status: "OPEN" },
      include: { company: true, contact: true, deal: true },
      orderBy: { dueDate: "asc" },
      take: 8,
    });

    const recentDeals = await prisma.deal.findMany({
      include: { company: true, contact: true },
      orderBy: { updatedAt: "desc" },
      take: 6,
    });

    res.json({
      pipelineValue: openDeals._sum.value ?? 0,
      openDealCount: openDeals._count._all,
      wonValue: wonDeals._sum.value ?? 0,
      wonCount: wonDeals._count._all,
      lostValue: lostDeals._sum.value ?? 0,
      lostCount: lostDeals._count._all,
      companyCount,
      contactCount,
      dealsByStage: dealsByStage.map((d) => ({
        stage: d.stage,
        value: d._sum.value ?? 0,
        count: d._count._all,
      })),
      upcomingTasks,
      recentDeals,
    });
  })
);
