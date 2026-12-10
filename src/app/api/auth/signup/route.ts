import { prisma } from "@/lib/db";
import { createSession, hashPassword } from "@/lib/auth";
import { ApiError, handle, ok, parseBody } from "@/lib/api";
import { signupSchema } from "@/lib/validation";

export const POST = handle(async (req) => {
  const data = await parseBody(req, signupSchema);

  const existing = await prisma.organization.findUnique({ where: { email: data.email }, select: { id: true } });
  if (existing) throw new ApiError(409, "An organization with this email already exists", { email: "Email already registered" });

  const org = await prisma.organization.create({
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone,
      description: data.description,
      logoUrl: data.logoUrl,
      passwordHash: await hashPassword(data.password),
    },
    select: { id: true, name: true },
  });

  await createSession({ sub: org.id, role: "org" });
  return ok({ organization: org }, 201);
});
