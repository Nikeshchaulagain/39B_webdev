import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, KeyRound, Mail } from "lucide-react";
import AuthCard from "../components/auth/AuthCard";
import Alert from "../components/ui/Alert";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import { validateForgotPassword } from "../utils/validators";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setSent(false);

    const nextErrors = validateForgotPassword({ email });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSent(true);
  }

  return (
    <AuthCard
      sideTitle="Secure access to your community workspace."
      sideSubtitle="We'll help you get back in quickly and safely, so you can keep making a difference."
      topAction={
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Sign in
        </Link>
      }
      icon={KeyRound}
      title="Forgot password?"
      subtitle="No worries. Enter the email linked to your account and we'll send you a link to reset your password."
      footer={
        <>
          Remembered your password?{" "}
          <Link to="/login" className="font-semibold text-brand-700 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {sent && (
          <Alert type="success">
            If <span className="font-semibold">{email.trim()}</span> is
            registered, a password reset link has been sent.
          </Alert>
        )}

        <Input
          id="email"
          name="email"
          type="email"
          label="Email address"
          icon={Mail}
          placeholder="admin@cvms.org"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />

        <Button type="submit" className="w-full">
          Send Reset Link
        </Button>

        <div className="flex items-center gap-2 rounded-lg border border-brand-200 bg-brand-50 px-3.5 py-2.5 text-xs font-medium text-brand-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-600" />
          <span>The reset link stays valid for 30 minutes.</span>
        </div>
      </form>
    </AuthCard>
  );
}
