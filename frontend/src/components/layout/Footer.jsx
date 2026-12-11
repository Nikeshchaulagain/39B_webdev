import Container from "./Container";

const year = new Date().getFullYear();

export default function Footer() {
  return (
    <footer id="contact" className="border-t border-slate-200 bg-slate-50 py-8">
      <Container className="flex flex-col items-center gap-2 text-center text-sm text-slate-600 sm:flex-row sm:justify-between sm:text-left">
        <p>CVMS — Community Volunteer Management System</p>
        <p>&copy; {year} More Volunteers &bull; Stronger Communities</p>
      </Container>
    </footer>
  );
}
