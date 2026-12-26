import prisma from "./server/src/db/prisma";

const permissions = await prisma.permissionTable.findMany({});

console.log("permissions :  ", permissions);
