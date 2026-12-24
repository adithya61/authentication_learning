import prisma from "./server/src/db/prisma";

const res = await prisma.permissionTable.findMany({
  where: {
    role: "ADMIN",
  },
  select: {
    permission: true,
  },
});

const s = new Set(res.map((r) => r.permission));
console.log(s);

console.log(res);
