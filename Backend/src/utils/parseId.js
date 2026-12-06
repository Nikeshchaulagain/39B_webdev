import { AppError } from "./AppError.js";

export function parseId(value, name = "id") {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    throw new AppError(`Invalid ${name}`, 400);
  }
  return id;
}
