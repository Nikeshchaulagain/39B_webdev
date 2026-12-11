import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Phone, User, UserPlus } from "lucide-react";
import AuthCard from "../components/auth/AuthCard";
import Alert from "../components/ui/Alert";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import { validateRegister } from "../utils/validators";
import { apiRequest } from "../utils/api";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
    agreeTerms: false,
  });
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = validateRegister(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    setNotice("");
    try {
      await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify({ fullName: form.fullName.trim(), phone: form.phone.trim(), email: form.email.trim(), password: form.password }),
      });
      navigate("/login", { state: { registered: true } });
    } catch (error) {
      setNotice(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      sideTitle="Start your volunteer journey today."
      sideSubtitle="Create an account to register for activities, check in with QR codes and track the difference you make."
      icon={UserPlus}
      title="Create your account"
      subtitle="Join the community and start volunteering today."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-brand-700 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Alert>{notice}</Alert>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            id="fullName"
            name="fullName"
            label="Full name"
            icon={User}
            placeholder="Your full name"
            autoComplete="name"
            value={form.fullName}
            onChange={handleChange}
            error={errors.fullName}
          />
          <Input
            id="phone"
            name="phone"
            type="tel"
            label="Phone number"
            icon={Phone}
            placeholder="98XXXXXXXX"
            autoComplete="tel"
            value={form.phone}
            onChange={handleChange}
            error={errors.phone}
          />
        </div>

        <Input
          id="email"
          name="email"
          type="email"
          label="Email address"
          icon={Mail}
          placeholder="you@example.com"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <PasswordInput
            id="password"
            name="password"
            label="Password"
            placeholder="Password"
            autoComplete="new-password"
            value={form.password}
            onChange={handleChange}
            error={errors.password}
          />
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            label="Confirm password"
            placeholder="Confirm"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
          />
        </div>

        <div className="rounded-lg border border-brand-100 bg-brand-50 px-4 py-3 text-sm text-brand-800">
          You are signing up as a <strong>Volunteer</strong>. Administrator accounts are created by the system administrator.
        </div>

        <div className="flex flex-col gap-1">
          <label className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-600">
            <input
              type="checkbox"
              name="agreeTerms"
              checked={form.agreeTerms}
              onChange={handleChange}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-brand-600"
            />
            <span>
              I agree to the{" "}
              <a
                href="#terms"
                onClick={(e) => e.preventDefault()}
                className="font-medium text-brand-700 hover:underline"
              >
                Terms of Service
              </a>{" "}
              and{" "}
              <a
                href="#privacy"
                onClick={(e) => e.preventDefault()}
                className="font-medium text-brand-700 hover:underline"
              >
                Privacy Policy
              </a>
            </span>
          </label>
          {errors.agreeTerms && (
            <Alert>{errors.agreeTerms}</Alert>
          )}
        </div>

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? "Creating account…" : "Create Account"}
        </Button>
      </form>
    </AuthCard>
  );
}
