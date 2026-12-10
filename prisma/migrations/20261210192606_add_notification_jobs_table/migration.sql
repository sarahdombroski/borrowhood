-- CreateTable
CREATE TABLE "NotificationJobs" (
    "id" SERIAL NOT NULL,
    "reservationId" INTEGER NOT NULL,
    "type" "NotificationType" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NotificationJobs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "NotificationJobs_reservationId_type_key" ON "NotificationJobs"("reservationId", "type");

-- AddForeignKey
ALTER TABLE "NotificationJobs" ADD CONSTRAINT "NotificationJobs_reservationId_fkey" FOREIGN KEY ("reservationId") REFERENCES "Reservation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
