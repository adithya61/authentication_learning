import type { Request } from "express";
import prisma from "../db/prisma";

export const postOwner = async (req: Request) => {
  const { id } = req.params;

  if (typeof id !== "string") return null;

  const post = await prisma.post.findUnique({
    where: {
      id,
    },
    select: {
      authorId: true,
    },
  });

  return post?.authorId;
};
