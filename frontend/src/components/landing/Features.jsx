import {
  BadgeCheck,
  Bell,
  CalendarPlus,
  ClipboardCheck,
  LayoutDashboard,
  MapPinned,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import Container from "../layout/Container";
import FeatureCard from "./FeatureCard";

const features = [
  {
    icon: ShieldCheck,
    title: "User Authentication",
    description:
      "Secure role-based access for volunteers and administrators with password recovery.",
  },
  {
    icon: BadgeCheck,
    title: "Unique Volunteer ID",
    description:
      "A permanent central identifier (CVMS-000xxx) generated automatically for each volunteer.",
  },
  {
    icon: CalendarPlus,
    title: "Activity Management",
    description:
      "Complete create, read, update, and delete lifecycle for community service activities.",
  },
  {
    icon: ClipboardCheck,
    title: "Activity Registration",
    description:
      "Slot-limited registration system so volunteers can join drives with live capacity tracking.",
  },
  {
    icon: MapPinned,
    title: "Interactive Mapping",
    description:
      "Visual geographic markers so volunteers can easily find exact activity locations.",
  },
  {
    icon: QrCode,
    title: "QR Attendance",
    description:
      "Fast QR code scanning for accurate, paperless check-in and check-out validation.",
  },
  {
    icon: LayoutDashboard,
    title: "Volunteer Dashboard",
    description:
      "Personal metrics, total hours, QR pass, and participation history in one place.",
  },
  {
    icon: Bell,
    title: "Announcements",
    description:
      "Real-time broadcast updates, schedule notices, and reminders from organizers.",
  },
];

export default function Features() {
  return (
    <section id="features" className="scroll-mt-16 py-16 sm:py-20">
      <Container>
        <h2 className="text-center text-3xl font-bold text-slate-900 sm:text-4xl">
          Everything your community needs
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">
          One platform, more impact — replacing scattered forms, spreadsheets,
          and paper attendance lists.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <FeatureCard
              key={feature.title}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
