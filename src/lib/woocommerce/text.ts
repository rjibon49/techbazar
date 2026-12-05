import { decode } from "he";

export function decodeWooText(
  value: string,
): string {
  return decode(value);
}