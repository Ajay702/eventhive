/**
 * Demo data: one platform admin, one organization with a published event, and some registrations.
 * Run with `npm run db:seed`. Safe to run again: it removes the previous demo data first.
 */
import { PrismaClient, Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { randomInt } from "crypto";
import { STOCK, avatar } from "../src/lib/stock-images";

const prisma = new PrismaClient();

const ADMIN = { email: "admin@eventhive.dev", password: "Admin@1234" };
const ORG = { email: "demo@techclub.dev", password: "Demo@1234" };

const ist = (date: string, time: string) => new Date(`${date}T${time}:00+05:30`);
const isoDay = (offsetDays: number) => new Date(Date.now() + offsetDays * 86400000).toISOString().slice(0, 10);
const code = () => "EVH-" + Array.from({ length: 8 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[randomInt(32)]).join("");

async function main() {
  await prisma.organization.deleteMany({ where: { email: { in: [ORG.email, "other@college.dev"] } } });

  await prisma.admin.upsert({
    where: { email: ADMIN.email },
    update: { passwordHash: await bcrypt.hash(ADMIN.password, 12) },
    create: { email: ADMIN.email, name: "Platform Admin", passwordHash: await bcrypt.hash(ADMIN.password, 12) },
  });

  const org = await prisma.organization.create({
    data: {
      name: "Campus Tech Club",
      email: ORG.email,
      phone: "+919876543210",
      description: "Student-run club organizing hackathons, workshops and tech talks.",
      passwordHash: await bcrypt.hash(ORG.password, 12),
    },
  });

  // A second organization, used to show that orgs cannot see each other's data
  const other = await prisma.organization.create({
    data: {
      name: "City College Cultural Society",
      email: "other@college.dev",
      phone: "+919800000000",
      passwordHash: await bcrypt.hash("Other@1234", 12),
    },
  });

  const eventDate = isoDay(30);
  const event = await prisma.event.create({
    data: {
      organizationId: org.id,
      slug: "techfest-2027",
      name: "TechFest 2027",
      description: "A full day of talks, workshops and a mini hackathon for students and young developers.",
      category: "Conference",
      startAt: ist(eventDate, "09:30"),
      endAt: ist(eventDate, "18:00"),
      mode: "OFFLINE",
      venue: "Main Auditorium, Block A, Chandigarh University",
      bannerUrl: STOCK.conferenceCrowd,
      images: [STOCK.speakerOnStage, STOCK.hackathonTables, STOCK.panelOnStage, STOCK.laptopsTogether, STOCK.audience, STOCK.talkInDarkRoom],
      organizerName: "Campus Tech Club",
      contactEmail: ORG.email,
      contactPhone: "+919876543210",
      status: "PUBLISHED",
      maxRegistrations: 300,
      registrationStartAt: new Date(Date.now() - 10 * 86400000),
      registrationEndAt: ist(isoDay(28), "23:59"),
      landingPage: {
        create: {
          template: "modern",
          heroHeading: "TechFest 2027",
          heroSubheading: "Build, learn and connect with 300+ student developers",
          highlights: ["12 expert talks", "Hands-on AI workshop", "6-hour mini hackathon", "Free lunch & swag"],
          primaryColor: "#2563eb",
          accentColor: "#f59e0b",
          fontFamily: "poppins",
          sections: {
            create: [
              { type: "ABOUT", title: "About the Event", position: 0, content: { body: "TechFest is our flagship annual event. Join us for a day packed with keynote talks from industry engineers, a practical workshop on building AI apps, and a mini hackathon with prizes.\n\nOpen to all college students — no prior experience needed." } },
              {
                type: "SCHEDULE", title: "Schedule", position: 1,
                content: { items: [
                  { time: "09:30", title: "Registration & breakfast" },
                  { time: "10:30", title: "Keynote: The next decade of software", description: "Opening talk" },
                  { time: "12:00", title: "Workshop: Build an AI app in 60 minutes" },
                  { time: "13:30", title: "Lunch" },
                  { time: "14:30", title: "Mini hackathon" },
                  { time: "17:30", title: "Demos & prize distribution" },
                ] },
              },
              {
                type: "SPEAKERS", title: "Speakers", position: 2,
                content: { items: [
                  { name: "Priya Sharma", role: "Staff Engineer, CloudScale", bio: "Works on distributed systems and developer tooling.", photo: avatar("Priya Sharma") },
                  { name: "Rahul Verma", role: "Founder, BuildSpace India", bio: "Mentor to 50+ student startups.", photo: avatar("Rahul Verma") },
                  { name: "Ananya Gupta", role: "ML Engineer, DataWorks", bio: "Builds production LLM applications.", photo: avatar("Ananya Gupta") },
                ] },
              },
              { type: "SPONSORS", title: "Our Sponsors", position: 3, content: { items: [{ name: "CloudScale", tier: "Gold" }, { name: "DataWorks", tier: "Silver" }, { name: "CodeCamp", tier: "Community" }] } },
              { type: "VENUE", title: "Venue", position: 4, content: { address: "Main Auditorium, Block A, Chandigarh University, Mohali, Punjab", directions: "Enter through Gate 2; the auditorium is next to the library." } },
              {
                type: "FAQ", title: "Frequently Asked Questions", position: 5,
                content: { items: [
                  { question: "Is the event free?", answer: "Yes, registration is completely free." },
                  { question: "Do I need to bring a laptop?", answer: "Bring one if you want to take part in the workshop and hackathon." },
                  { question: "Will I get a certificate?", answer: "Yes, all attendees receive a participation certificate." },
                ] },
              },
              { type: "GALLERY", title: "Last year at TechFest", position: 6, content: { images: [] } },
              { type: "CONTACT", title: "Contact Us", position: 7, content: { email: ORG.email, phone: "+91 98765 43210", note: "We usually reply within a day." } },
            ],
          },
        },
      },
      formFields: {
        create: [
          { systemKey: "name", label: "Full name", type: "SHORT_TEXT", required: true, position: 0, placeholder: "Your full name" },
          { systemKey: "email", label: "Email", type: "EMAIL", required: true, position: 1, placeholder: "you@example.com" },
          { systemKey: "phone", label: "Phone", type: "PHONE", required: true, position: 2, placeholder: "+91 98765 43210" },
          { label: "College / University", type: "SHORT_TEXT", required: true, position: 3 },
          { label: "Course / Branch", type: "DROPDOWN", required: true, position: 4, options: ["CSE", "IT", "ECE", "ME", "Other"] },
          { label: "Year of study", type: "RADIO", required: true, position: 5, options: ["1st", "2nd", "3rd", "4th"] },
          { label: "Interests", type: "CHECKBOX", required: false, position: 6, options: ["AI / ML", "Web", "Mobile", "Cloud"] },
          { label: "Age", type: "NUMBER", required: false, position: 7, minValue: 15, maxValue: 60 },
        ],
      },
      ticketCategories: {
        create: [
          { name: "General", description: "Access to talks and workshop", quantity: 200, position: 0 },
          { name: "Student Pass", description: "Includes hackathon participation", quantity: 80, position: 1 },
          { name: "VIP", description: "Front-row seating and speaker lunch", quantity: 20, position: 2 },
        ],
      },
    },
    include: { formFields: true, ticketCategories: true },
  });

  // Sample registrations spread over the last 10 days
  const people = [
    ["Aarav Mehta", "aarav@example.com", "+919811111111", "Chandigarh University", "CSE", "3rd", ["AI / ML", "Web"]],
    ["Diya Patel", "diya@example.com", "+919822222222", "Punjab University", "IT", "2nd", ["Web"]],
    ["Kabir Singh", "kabir@example.com", "+919833333333", "Chandigarh University", "ECE", "4th", ["Cloud"]],
    ["Isha Nair", "isha@example.com", "+919844444444", "PEC", "CSE", "1st", ["AI / ML"]],
    ["Vihaan Rao", "vihaan@example.com", "+919855555555", "Chitkara University", "ME", "3rd", []],
    ["Meera Joshi", "meera@example.com", "+919866666666", "Chandigarh University", "CSE", "2nd", ["Mobile", "Web"]],
  ] as const;
  const f = (label: string) => event.formFields.find((x) => x.label === label)!;
  for (const [i, p] of people.entries()) {
    const ticket = event.ticketCategories[i % 3];
    const answers = [
      { fieldId: f("Full name").id, label: "Full name", type: "SHORT_TEXT", value: p[0] },
      { fieldId: f("Email").id, label: "Email", type: "EMAIL", value: p[1] },
      { fieldId: f("Phone").id, label: "Phone", type: "PHONE", value: p[2] },
      { fieldId: f("College / University").id, label: "College / University", type: "SHORT_TEXT", value: p[3] },
      { fieldId: f("Course / Branch").id, label: "Course / Branch", type: "DROPDOWN", value: p[4] },
      { fieldId: f("Year of study").id, label: "Year of study", type: "RADIO", value: p[5] },
      { fieldId: f("Interests").id, label: "Interests", type: "CHECKBOX", value: [...p[6]] },
      { fieldId: f("Age").id, label: "Age", type: "NUMBER", value: String(19 + i) },
    ];
    await prisma.registration.create({
      data: {
        code: code(),
        eventId: event.id,
        ticketCategoryId: ticket.id,
        name: p[0],
        email: p[1],
        phone: p[2],
        answers: answers as Prisma.InputJsonValue,
        createdAt: new Date(Date.now() - (9 - i * 1.5) * 86400000),
      },
    });
  }

  // More public events, so the home page shows a few cards: a published one for the second
  // organization (it still can't see or edit Campus Tech Club's events) and a hackathon on the demo organization.
  const simpleForm = {
    create: [
      { systemKey: "name", label: "Full name", type: "SHORT_TEXT" as const, required: true, position: 0, placeholder: "Your full name" },
      { systemKey: "email", label: "Email", type: "EMAIL" as const, required: true, position: 1, placeholder: "you@example.com" },
      { systemKey: "phone", label: "Phone", type: "PHONE" as const, required: false, position: 2 },
    ],
  };
  await prisma.event.create({
    data: {
      organizationId: other.id,
      slug: "annual-cultural-night",
      name: "Annual Cultural Night",
      description: "Music, dance and drama performances by students, followed by a live band on the open-air stage.",
      category: "Cultural",
      startAt: ist(isoDay(45), "18:00"),
      endAt: ist(isoDay(45), "22:00"),
      venue: "Open Air Theatre, City College",
      bannerUrl: STOCK.concertNight,
      images: [STOCK.concertCrowd, STOCK.concertNight],
      organizerName: "Cultural Society",
      contactEmail: "other@college.dev",
      status: "PUBLISHED",
      landingPage: {
        create: {
          template: "classic",
          heroHeading: "Annual Cultural Night",
          heroSubheading: "One evening of music, dance and theatre under the stars",
          highlights: ["20+ performances", "Live band finale", "Food stalls"],
          primaryColor: "#e11d48",
          accentColor: "#f97316",
          fontFamily: "playfair",
          sections: {
            create: [
              { type: "ABOUT", title: "About the Night", position: 0, content: { body: "Our biggest student showcase of the year: classical and western music, dance troupes, a short play and a live band to close the night." } },
              { type: "GALLERY", title: "Gallery", position: 1, content: { images: [] } },
              { type: "VENUE", title: "Venue", position: 2, content: { address: "Open Air Theatre, City College", directions: "Seating opens at 5:30 PM." } },
            ],
          },
        },
      },
      formFields: simpleForm,
      ticketCategories: { create: [{ name: "General", quantity: 500, position: 0 }] },
    },
  });

  await prisma.event.create({
    data: {
      organizationId: org.id,
      slug: "hack-the-campus-2027",
      name: "Hack the Campus 2027",
      description: "A 24-hour student hackathon: build something that makes campus life better.",
      category: "Hackathon",
      startAt: ist(isoDay(60), "10:00"),
      endAt: ist(isoDay(61), "10:00"),
      venue: "Innovation Lab, Block D",
      bannerUrl: STOCK.hackathonTables,
      images: [STOCK.laptopsTogether, STOCK.hackathonTables],
      organizerName: "Campus Tech Club",
      contactEmail: ORG.email,
      status: "PUBLISHED",
      landingPage: {
        create: {
          template: "minimal",
          heroHeading: "Hack the Campus 2027",
          heroSubheading: "24 hours, teams of four, one goal: make campus life better",
          highlights: ["24-hour build", "Mentors on call", "Prizes worth ₹1 lakh"],
          primaryColor: "#059669",
          accentColor: "#0ea5e9",
          fontFamily: "grotesk",
          sections: {
            create: [
              { type: "ABOUT", title: "About", position: 0, content: { body: "Form a team of up to four, pick a campus problem and ship a working prototype in 24 hours. Food, Wi-Fi and mentors included." } },
              { type: "FAQ", title: "FAQs", position: 1, content: { items: [{ question: "Do I need a team?", answer: "No. Come alone and we'll help you find one." }] } },
            ],
          },
        },
      },
      formFields: simpleForm,
      ticketCategories: { create: [{ name: "Participant", quantity: 120, position: 0 }, { name: "Mentor", quantity: 15, position: 1 }] },
    },
  });

  console.log("Seeded demo data:");
  console.log(`  Organization login: ${ORG.email} / ${ORG.password}`);
  console.log(`  Admin login:        ${ADMIN.email} / ${ADMIN.password}`);
  console.log(`  Public page:        /event/techfest-2027`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
