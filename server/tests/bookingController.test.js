import { afterEach, describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import Show from "../models/Show.js";
import { getOccupiedSeats } from "../controllers/bookingController.js";

const fakeRes = () => ({
  body: null,
  json(payload) {
    this.body = payload;
    return this;
  },
});

describe("getOccupiedSeats", () => {
  afterEach(() => mock.restoreAll());

  it("returns the seat ids that are already taken", async () => {
    mock.method(Show, "findById", async () => ({
      occupiedSeats: { A1: "user_1", B4: "user_2" },
    }));
    const res = fakeRes();

    await getOccupiedSeats({ params: { showId: "show_1" } }, res);

    assert.deepEqual(res.body, { success: true, occupiedSeats: ["A1", "B4"] });
  });

  it("reports failure when the show does not exist", async () => {
    mock.method(Show, "findById", async () => null);
    const res = fakeRes();

    await getOccupiedSeats({ params: { showId: "missing" } }, res);

    assert.equal(res.body.success, false);
  });
});
