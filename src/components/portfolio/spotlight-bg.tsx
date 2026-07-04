"use client";

/**
 * Ambient animated background: soft white/gray drifting spotlights + a subtle
 * masked grid. Apple-style premium black canvas. Sits behind all content.
 */
export function SpotlightBg() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* base */}
      <div className="absolute inset-0 bg-black" />

      {/* drifting white spotlights */}
      <div className="absolute -left-1/4 top-0 h-[60vh] w-[60vh] animate-spotlight-left rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.07)_0%,transparent_60%)] blur-3xl" />
      <div className="absolute -right-1/4 top-1/3 h-[55vh] w-[55vh] animate-spotlight-right rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.05)_0%,transparent_60%)] blur-3xl" />
      <div className="absolute bottom-0 left-1/3 h-[50vh] w-[50vh] animate-spotlight-left rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.04)_0%,transparent_60%)] blur-3xl" />

      {/* subtle grid */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 75%)",
        }}
      />
    </div>
  );
}
