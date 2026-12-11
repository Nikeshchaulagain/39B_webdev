import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, Mail, Phone, User, UserPlus, Users } from "lucide-react";
import AuthCard from "../components/auth/AuthCard";
import Alert from "../components/ui/Alert";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import { validateRegister } from "../utils/validators";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "volunteer",
    agreeTerms: false,
  });
  const [errors, setErrors] = useState({});

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = validateRegister(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    navigate("/login", { state: { registered: true } });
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

        <div className="flex flex-col gap-1.5">
          <label htmlFor="role" className="text-sm font-medium text-slate-700">
            I want to join as
          </label>
          <div className="relative flex items-center">
            <Users
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <select
              id="role"
              name="role"
              value={form.role}
              onChange={handleChange}
              className="min-h-11 w-full appearance-none rounded-lg border border-slate-300 bg-white py-2.5 pr-10 pl-10 text-sm text-slate-900 outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
            >
              <option value="volunteer">Volunteer</option>
              <option value="admin">Administrator</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3.5 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
          </div>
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

        <Button type="submit" className="w-full">
          Create Account
        </Button>
      </form>
    </AuthCard>
  );
}
