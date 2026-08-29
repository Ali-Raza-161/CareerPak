import Link from "next/link";

export function CtaBanner() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      <div className="relative overflow-hidden rounded-[16px] bg-secondary px-6 py-12 text-white sm:px-12">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_right,_rgba(37,99,235,0.45),_transparent_50%)]" />
        <div className="relative max-w-xl">
          <h2 className="text-2xl font-bold sm:text-3xl">Ready to land your next role?</h2>
          <p className="mt-2 text-sm text-white/75">
            Create a free seeker account, save jobs, and apply with your CareerPak profile.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/signup"
              className="rounded-[12px] bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              Create free account
            </Link>
            <Link
              href="/signup?role=employer"
              className="rounded-[12px] border border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              Hire talent
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
