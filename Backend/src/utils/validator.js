const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ACTIVITY_STATUSES = ["upcoming", "ongoing", "completed", "cancelled"];

const isText = (value) => typeof value === "string" && value.trim().length > 0;

export function validatePassword(password) {
  if (typeof password !== "string" || password.length < 8) {
    return "Password must be at least 8 characters";
  }
  if (Buffer.byteLength(password) > 72) {
    return "Password must be at most 72 bytes";
  }
  return null;
}

export function validateRegister(body) {
  const { fullName, email, password, phone, address } = body ?? {};
  if (!isText(fullName) || !isText(email)) {
    return "Full name, email and password are required";
  }
  if (fullName.trim().length < 2 || fullName.trim().length > 60) {
    return "Full name must be 2 to 60 characters";
  }
  if (!EMAIL_REGEX.test(email.trim())) return "Email is not valid";
  if (phone && (typeof phone !== "string" || !/^\+?[0-9\- ]{7,20}$/.test(phone))) {
    return "Phone number is not valid";
  }
  if (address && typeof address !== "string") return "Address must be text";
  return validatePassword(password);
}

export function validateLogin(body) {
  const { email, password } = body ?? {};
  if (!isText(email) || typeof password !== "string" || !password) {
    return "Email and password are required";
  }
  return null;
}

// partial = true is used for updates, where every field is optional
export function validateActivity(body, partial = false) {
  const data = body ?? {};
  const required = ["title", "category", "activity_date", "start_time", "end_time", "location_name", "capacity"];
  for (const field of required) {
    const value = data[field];
    if (value === undefined && partial) continue;
    if (value === undefined || value === null || String(value).trim() === "") {
      return `${field} is required`;
    }
  }
  if (data.capacity !== undefined && (!Number.isInteger(data.capacity) || data.capacity < 1)) {
    return "capacity must be a positive whole number";
  }
  if (data.activity_date !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(data.activity_date)) {
    return "activity_date must be in YYYY-MM-DD format";
  }
  if (data.status !== undefined && !ACTIVITY_STATUSES.includes(data.status)) {
    return `status must be one of: ${ACTIVITY_STATUSES.join(", ")}`;
  }
  return null;
}

export function validateAnnouncement(body, partial = false) {
  const { title, content, status } = body ?? {};
  for (const [name, value] of [["title", title], ["content", content]]) {
    if (value === undefined && partial) continue;
    if (!isText(value)) return `${name} is required`;
  }
  if (status !== undefined && !["draft", "published"].includes(status)) {
    return "status must be draft or published";
  }
  return null;
}
