import prisma from "../db/prisma";

export const logoutAll = async (Userid: string) => {
  await prisma.refresh_Tokens.updateMany({
    where: {
      Userid,
    },
    data: {
      revokedAt: new Date(),
    },
  });
};
