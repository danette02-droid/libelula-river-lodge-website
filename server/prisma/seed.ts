import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.task.deleteMany();
  await prisma.deal.deleteMany();
  await prisma.contact.deleteMany();
  await prisma.company.deleteMany();

  const acme = await prisma.company.create({
    data: {
      name: "Acme Manufacturing",
      industry: "Manufacturing",
      website: "https://acme-mfg.example.com",
      phone: "+1 415 555 0142",
      address: "500 Industrial Way, Fremont, CA",
      notes: "Interested in IoT sensor retrofits for their production line.",
    },
  });

  const brightgrid = await prisma.company.create({
    data: {
      name: "BrightGrid Utilities",
      industry: "Energy",
      website: "https://brightgrid.example.com",
      phone: "+1 512 555 0198",
      address: "88 Power Ln, Austin, TX",
      notes: "Piloting smart meter analytics platform.",
    },
  });

  const northwind = await prisma.company.create({
    data: {
      name: "Northwind Logistics",
      industry: "Logistics",
      website: "https://northwind-logistics.example.com",
      phone: "+1 312 555 0110",
      address: "12 Harbor Dr, Chicago, IL",
      notes: "Evaluating fleet telematics and predictive maintenance.",
    },
  });

  const [acmeContact, brightgridContact, northwindContact, northwindContact2] =
    await Promise.all([
      prisma.contact.create({
        data: {
          firstName: "Elena",
          lastName: "Martinez",
          email: "elena.martinez@acme-mfg.example.com",
          phone: "+1 415 555 0143",
          jobTitle: "VP of Operations",
          companyId: acme.id,
        },
      }),
      prisma.contact.create({
        data: {
          firstName: "David",
          lastName: "Chen",
          email: "d.chen@brightgrid.example.com",
          phone: "+1 512 555 0199",
          jobTitle: "Director of Innovation",
          companyId: brightgrid.id,
        },
      }),
      prisma.contact.create({
        data: {
          firstName: "Priya",
          lastName: "Natarajan",
          email: "priya.n@northwind-logistics.example.com",
          phone: "+1 312 555 0111",
          jobTitle: "CTO",
          companyId: northwind.id,
        },
      }),
      prisma.contact.create({
        data: {
          firstName: "Sam",
          lastName: "Okafor",
          email: "sam.okafor@northwind-logistics.example.com",
          phone: "+1 312 555 0112",
          jobTitle: "Procurement Manager",
          companyId: northwind.id,
        },
      }),
    ]);

  const deal1 = await prisma.deal.create({
    data: {
      title: "IoT Sensor Retrofit - Phase 1",
      stage: "PROPOSAL",
      value: 84000,
      probability: 60,
      expectedCloseDate: new Date(Date.now() + 21 * 24 * 3600 * 1000),
      companyId: acme.id,
      contactId: acmeContact.id,
      notes: "Awaiting sign-off from plant manager.",
    },
  });

  const deal2 = await prisma.deal.create({
    data: {
      title: "Smart Meter Analytics Pilot",
      stage: "NEGOTIATION",
      value: 156000,
      probability: 75,
      expectedCloseDate: new Date(Date.now() + 10 * 24 * 3600 * 1000),
      companyId: brightgrid.id,
      contactId: brightgridContact.id,
      notes: "Negotiating multi-year support contract.",
    },
  });

  await prisma.deal.create({
    data: {
      title: "Fleet Telematics Rollout",
      stage: "QUALIFIED",
      value: 210000,
      probability: 35,
      expectedCloseDate: new Date(Date.now() + 45 * 24 * 3600 * 1000),
      companyId: northwind.id,
      contactId: northwindContact.id,
      notes: "Needs board approval for CapEx.",
    },
  });

  await prisma.deal.create({
    data: {
      title: "Predictive Maintenance Add-on",
      stage: "LEAD",
      value: 42000,
      probability: 15,
      companyId: northwind.id,
      contactId: northwindContact2.id,
    },
  });

  await prisma.deal.create({
    data: {
      title: "Warehouse Automation Sensors",
      stage: "WON",
      value: 63000,
      probability: 100,
      companyId: acme.id,
      contactId: acmeContact.id,
    },
  });

  await prisma.deal.create({
    data: {
      title: "Legacy SCADA Integration",
      stage: "LOST",
      value: 27000,
      probability: 0,
      companyId: brightgrid.id,
      contactId: brightgridContact.id,
      notes: "Chose competitor due to on-prem requirement.",
    },
  });

  await prisma.task.createMany({
    data: [
      {
        title: "Send updated proposal to Elena",
        dueDate: new Date(Date.now() + 2 * 24 * 3600 * 1000),
        companyId: acme.id,
        contactId: acmeContact.id,
        dealId: deal1.id,
      },
      {
        title: "Prep contract redlines for BrightGrid",
        dueDate: new Date(Date.now() + 1 * 24 * 3600 * 1000),
        companyId: brightgrid.id,
        contactId: brightgridContact.id,
        dealId: deal2.id,
      },
      {
        title: "Schedule technical demo with Northwind CTO",
        dueDate: new Date(Date.now() + 5 * 24 * 3600 * 1000),
        companyId: northwind.id,
        contactId: northwindContact.id,
      },
      {
        title: "Follow up on Q3 renewal",
        dueDate: new Date(Date.now() - 1 * 24 * 3600 * 1000),
        companyId: acme.id,
      },
      {
        title: "Quarterly check-in call",
        status: "DONE",
        companyId: brightgrid.id,
      },
    ],
  });

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
