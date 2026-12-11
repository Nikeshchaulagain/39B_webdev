import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Mail, Phone, QrCode, Users } from "lucide-react";
import AuthCard from "../components/auth/AuthCard";
import Alert from "../components/ui/Alert";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import { validateLogin } from "../utils/validators";

export default function Login() {
  const location = useLocation();

  const [form, setForm] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState({ type: "success", message: "" });

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setNotice({ type: "success", message: "" });

    const nextErrors = validateLogin(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setNotice({
      type: "success",
      message: `Signed in preview as ${form.email.trim()}.`,
    });
  }

  function handleQuickOption(methodName) {
    setNotice({
      type: "info",
      message: `${methodName} login UI selected. Connect your auth service when ready.`,
    });
  }

  return (
    <AuthCard
      sideTitle="Together, we make a difference."
      sideSubtitle="Join volunteers across the community to organize activities, track attendance and build stronger neighbourhoods."
      icon={Users}
      title="Welcome back"
      subtitle="Sign in to continue to your CVMS dashboard."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link to="/register" className="font-semibold text-brand-700 hover:underline">
            Sign up
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {location.state?.registered && (
          <Alert type="success">
            Account created! You can now sign in with your credentials.
          </Alert>
        )}

        <Alert type={notice.type}>{notice.message}</Alert>

        <Input
          id="email"
          name="email"
          type="email"
          label="Email address"
          icon={Mail}
          placeholder="admin@cvms.org"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />

        <PasswordInput
          id="password"
          name="password"
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />

        <div className="flex items-center justify-between text-sm">
          <label className="flex cursor-pointer items-center gap-2 text-slate-600">
            <input
              type="checkbox"
              name="rememberMe"
              checked={form.rememberMe}
              onChange={handleChange}
              className="h-4 w-4 rounded border-slate-300 accent-brand-600"
            />
            Remember me
          </label>

          <Link
            to="/forgot-password"
            className="font-medium text-brand-700 hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" className="w-full">
          Sign In
        </Button>

        <div className="relative my-1 flex items-center justify-center">
          <div className="w-full border-t border-slate-200" />
          <span className="bg-white px-3 text-xs text-slate-400">
            or continue with
          </span>
          <div className="w-full border-t border-slate-200" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleQuickOption("QR Code")}
            className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <QrCode className="h-4 w-4 text-slate-500" />
            QR Code
          </button>
          <button
            type="button"
            onClick={() => handleQuickOption("Phone OTP")}
            className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Phone className="h-4 w-4 text-slate-500" />
            Phone OTP
          </button>
        </div>
      </form>
    </AuthCard>
  );
}
