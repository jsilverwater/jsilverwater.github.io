import { Orbit } from "../components/Orbit";
export default function Home() {
  return (
    <main className="frame hero flex">
      <section>
        <div className="mb-7 h-1 w-12 bg-(--accent)" />
        <h1 className="font-semibold">Mathematics &amp; Computer Science</h1>
        <p className="mt-6 text-lg text-(--muted)">
          This blog is under construction.
        </p>
      </section>
      <Orbit />
    </main>
  );
}
