"use client";

/**
 * Ambient animated background: soft violet + fuchsia drifting spotlights + a
 * subtle masked grid. Premium colored glassy aesthetic.
 */
export function SpotlightBg() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* base */}
      <div className="absolute inset-0 bg-[#0a0612]" />

      {/* drifting colored spotlights */}
      <div className="absolute -left-1/4 top-0 h-[60vh] w-[60vh] animate-spotlight-left rounded-full bg-[radial-gradient(circle,rgba(168,85,247,0.16)_0%,transparent_60%)] blur-3xl" />
      <div className="absolute -right-1/4 top-1/3 h-[55vh] w-[55vh] animate-spotlight-right rounded-full bg-[radial-gradient(circle,rgba(232,121,249,0.13)_0%,transparent_60%)] blur-3xl" />
      <div className="absolute bottom-0 left-1/3 h-[50vh] w-[50vh] animate-spotlight-left rounded-full bg-[radial-gradient(circle,rgba(168,85,247,0.10)_0%,transparent_60%)] blur-3xl" />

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
