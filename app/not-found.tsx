import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section shell" aria-labelledby="not-found-title">
      <div className="card legal">
        <p className="section-kicker">Page not found</p>
        <h1 id="not-found-title">This page does not exist.</h1>
        <p>
          You can go back to the home page or explore the projects.
        </p>
        <div className="hero-actions">
          <Link className="btn btn-primary" href="/">
            Back to home
          </Link>
          <Link className="btn btn-secondary" href="/projects">
            Explore the projects
          </Link>
        </div>
      </div>
    </section>
  );
}
