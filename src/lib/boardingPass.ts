import { BOOKING_TIMES } from "./booking";
import { plainCapitals } from "./cityCodes";

/** The numbers of a boarding pass. Each one comes from the booking; none is made up. */

export const CARRIER = "WAX";
export const LOME = "LFW";
/** Every meeting is one to one: there is a single seat. */
export const SEAT = "1A";
/** A passenger is asked to be ready before the departure. */
export const BOARDING_MINUTES = 10;

const REFERENCE_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/**
 * Six characters, like an airline's booking reference, without the ones that are
 * easily confused (0 and O, 1 and I). Two bookings never share one: multiplying by
 * an odd number only shuffles the 32^6 possible values.
 */
export function bookingReference(id: number) {
  const mixed = Math.imul(id, 0x2545f491) & (2 ** 30 - 1);
  return Array.from({ length: 6 }, (_, i) => REFERENCE_LETTERS[(mixed >>> (i * 5)) & 31]).join("");
}

/** As with an airline, the same departure time has the same flight number every day. */
export const flightNumber = (start: Date) =>
  String(101 + BOOKING_TIMES.indexOf(start.toISOString().slice(11, 16)));

/** 13 digits, as on an e-ticket: the issuer (228, the code of Togo) then the slot, YYMMDDHHMM. */
export const ticketNumber = (start: Date) => `228 ${start.toISOString().replace(/\D/g, "").slice(2, 12)}`;

const dayOfYear = (date: Date) => Math.floor((date.getTime() - Date.UTC(date.getUTCFullYear(), 0, 0)) / 86_400_000);

type Coded = { name: string; reference: string; from: string; flight: string; start: Date; sequence: number };

/** The mandatory items of an IATA bar coded boarding pass (Resolution 792), 60 characters. */
export function barcodeText({ name, reference, from, flight, start, sequence }: Coded) {
  const pad = (text: string, length: number) => text.slice(0, length).padEnd(length);
  return [
    "M1",
    pad(plainCapitals(name), 20),
    "E",
    pad(reference, 7),
    pad(from, 3),
    LOME,
    CARRIER,
    flight.padStart(4, "0") + " ",
    String(dayOfYear(start)).padStart(3, "0"),
    "F",
    SEAT.padStart(4, "0"),
    String(sequence).padStart(4, "0") + " ",
    "1",
    "00",
  ].join("");
}

export type Barcode = { path: string; width: number; height: number };

/** Draws a PDF417 symbol as one path, with a unit per module. */
export async function pdf417(text: string): Promise<Barcode> {
  const { PDF417 } = await import("pdf417-generator");
  let path = "";
  const { ROWHEIGHT, QUIETV } = PDF417;
  // The library paints a canvas pixel row by pixel row; one in ROWHEIGHT is enough.
  const canvas = {
    width: 0,
    height: 0,
    getContext: () => ({
      fillStyle: "",
      scale: () => {},
      fillRect: (x: number, y: number, width: number) => {
        if ((y - QUIETV) % ROWHEIGHT === 0) path += `M${x} ${y}h${width}v${ROWHEIGHT}h${-width}z`;
      },
    }),
  };
  PDF417.draw(text, canvas, 4, undefined, 1);
  return { path, width: canvas.width, height: canvas.height };
}
