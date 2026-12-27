export default function App() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#040712] px-4 text-center text-white">
      <img
        src="/app-logo.png"
        alt="BOOYAREWARDS"
        className="h-24 w-24 rounded-2xl border-2 border-amber-400 shadow-[0_0_30px_rgba(250,204,21,0.35)]"
      />
      <h1 className="font-gaming mt-5 text-3xl tracking-wider text-amber-400 sm:text-4xl">
        BOOYAREWARDS
      </h1>
      <p className="mt-3 max-w-md text-sm font-semibold leading-relaxed text-slate-300">
        Platform is temporarily closed for scheduled upgrades. All player profiles, team roles, and data are 100% safe.
      </p>
      <span className="mt-6 rounded-full border border-amber-400/50 bg-amber-400/15 px-5 py-2 text-xs font-black tracking-wide text-amber-300">
        WE WILL BE BACK SOON 🚀
      </span>
    </div>
  );
}
