const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[0-9\- ]{7,20}$/;

export function validateLogin({ email, password }) {
  const errors = {};
  if (!email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (!password) {
    errors.password = "Password is required";
  }
  return errors;
}

export function validateRegister({
  fullName,
  phone,
  email,
  password,
  confirmPassword,
  agreeTerms,
}) {
  const errors = {};
  const trimmedName = fullName.trim();
  if (trimmedName.length < 2 || trimmedName.length > 60) {
    errors.fullName = "Full name must be between 2 and 60 characters";
  }
  if (phone && !PHONE_REGEX.test(phone.trim())) {
    errors.phone = "Enter a valid phone number (7–20 digits)";
  }
  if (!email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  } else if (password.length > 72) {
    errors.password = "Password must be at most 72 characters";
  }
  if (confirmPassword !== password) {
    errors.confirmPassword = "Passwords do not match";
  }
  if (!agreeTerms) {
    errors.agreeTerms = "You must agree to the Terms of Service and Privacy Policy";
  }
  return errors;
}

export function validateForgotPassword({ email }) {
  const errors = {};
  if (!email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  return errors;
}

export function validateResetPassword({ token, password, confirmPassword }) {
  const errors = {};
  if (!token || !token.trim()) {
    errors.token = "Reset token is missing or invalid";
  }
  if (password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  } else if (password.length > 72) {
    errors.password = "Password must be at most 72 characters";
  }
  if (confirmPassword !== password) {
    errors.confirmPassword = "Passwords do not match";
  }
  return errors;
}
