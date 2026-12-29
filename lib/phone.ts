/** Turns 0712 345 678, 0112..., 254... or +254... into +2547XXXXXXXX. Null if it isn't a Kenyan mobile number. */
export function toKenyanMobile(input: string) {
  const digits = input.replace(/[\s()-]/g, "").replace(/^\+/, "");
  const match = digits.match(/^(?:254|0)?([17]\d{8})$/);
  return match ? `+254${match[1]}` : null;
}
