/**
 * When the company cancels a trip, every confirmed booking on it is cancelled with a full refund.
 * Runs against a real MongoDB (MONGODB_URI; its database is wiped first).
 *
 *   npm test
 */
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import mongoose from "mongoose";
import { connectDB, disconnectDB } from "../src/config/db";
import { Booking, Bus, Trip } from "../src/models";
import { cancelTrip } from "../src/services/trip.service";
import { newBookingCode } from "../src/utils/bookingCode";

before(async () => {
  await connectDB();
  await mongoose.connection.dropDatabase();
});

after(disconnectDB);

test("cancelling a trip cancels its confirmed bookings and refunds each in full", async () => {
  const bus = await Bus.create({ plateNumber: "T-CANCEL", busClass: "REGULAR", size: "LARGE" });
  const trip = await Trip.create({
    busId: bus._id, from: "DAMASCUS", to: "ALEPPO", seatPrice: 85000,
    departureAt: new Date(Date.now() + 2 * 86400000), bookedSeats: [1, 2, 3],
  });
  const booking = (seats: number[]) =>
    Booking.create({
      code: newBookingCode(), tripId: trip._id, customerName: "Test", customerPhone: "+963944123456",
      seats: seats.map((seatNumber) => ({ seatNumber, passengerName: "Test" })),
      seatPrice: 85000, total: 85000 * seats.length, paymentMethod: "CASH", channel: "RECEPTION", status: "CONFIRMED",
    });
  await booking([1, 2]);
  await booking([3]);

  const { trip: cancelled, cancelledBookings } = await cancelTrip(String(trip._id));

  assert.equal(cancelled.status, "CANCELLED");
  assert.equal(cancelledBookings, 2);
  const bookings = await Booking.find({ tripId: trip._id }).lean();
  for (const b of bookings) {
    assert.equal(b.status, "CANCELLED");
    assert.equal(b.refunded, false);
    assert.equal(b.refundAmount, b.total, "the whole amount is refunded");
  }
  assert.deepEqual((await Trip.findById(trip._id).lean())?.bookedSeats, []);
});
