import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";

export default function CallToAction() {
  return (
    <section className="bg-linear-to-r from-brand-800 via-brand-700 to-brand-800 py-16 sm:py-20">
      <Container>
        <div className="px-6 py-12 text-center sm:px-12">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Ready to make a difference?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-brand-100">
            Create your free CVMS account to discover community drives, get your
            Volunteer ID, and start tracking your impact.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button as={Link} to="/register" variant="light">
              Create an account
            </Button>
            <Button
              as={Link}
              to="/login"
              variant="outline"
              className="border-white/50 text-white hover:bg-white/10"
            >
              Sign in
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
