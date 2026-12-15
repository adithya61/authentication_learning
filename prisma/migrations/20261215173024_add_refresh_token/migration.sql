-- CreateTable
CREATE TABLE "Refresh_Tokens" (
    "Userid" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Refresh_Tokens_pkey" PRIMARY KEY ("Userid")
);
