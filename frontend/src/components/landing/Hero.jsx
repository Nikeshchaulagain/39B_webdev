import { Link } from "react-router-dom";
import { ArrowRight, MapPin, QrCode, Users } from "lucide-react";
import Container from "../layout/Container";
import Button from "../ui/Button";

export default function Hero() {
  return (
    <section
      id="top"
      className="bg-linear-to-b from-brand-50 via-white to-white"
    >
      <Container className="py-16 text-center sm:py-24">
        <p className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-4 py-1.5 text-xs font-semibold tracking-wide text-brand-800 uppercase">
          Community Volunteer Management System
        </p>

        <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
          Connecting People.{" "}
          <span className="text-brand-700">Building Communities.</span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
          One unified platform to discover local volunteer activities, view event
          locations on a map, get your unique Volunteer ID, and check in with fast
          QR code attendance.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button as={Link} to="/register" className="sm:min-w-44">
            Get started
            <ArrowRight className="h-4 w-4" />
          </Button>
          <Button as="a" href="#features" variant="outline">
            See features
          </Button>
        </div>

        <div className="mx-auto mt-12 grid max-w-3xl gap-4 sm:grid-cols-3">
          <div className="flex items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
            <Users className="h-5 w-5 text-brand-600" />
            <div className="text-left">
              <p className="text-sm font-bold text-slate-900">1,248+</p>
              <p className="text-xs text-slate-500">Active Volunteers</p>
            </div>
          </div>
          <div className="flex items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
            <MapPin className="h-5 w-5 text-brand-600" />
            <div className="text-left">
              <p className="text-sm font-bold text-slate-900">Live Mapping</p>
              <p className="text-xs text-slate-500">Activity Locations</p>
            </div>
          </div>
          <div className="flex items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
            <QrCode className="h-5 w-5 text-brand-600" />
            <div className="text-left">
              <p className="text-sm font-bold text-slate-900">QR Check-In</p>
              <p className="text-xs text-slate-500">Instant Attendance</p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
