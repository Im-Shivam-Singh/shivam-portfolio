"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Github, Linkedin, Send, MapPin, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { profile } from "@/lib/portfolio-data";
import { toast } from "sonner";

export function Contact() {
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get("name") || "").trim(),
      email: String(data.get("email") || "").trim(),
      message: String(data.get("message") || "").trim(),
    };

    if (!payload.name || !payload.email || !payload.message) {
      toast.error("Please fill in all fields.");
      return;
    }
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email);
    if (!emailOk) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Request failed");
      toast.success("Message sent! I'll get back to you soon.");
      form.reset();
    } catch {
      toast.error("Something went wrong. Please try again or email me directly.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="contact" className="relative px-4 py-24 sm:py-28">
      {/* glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[50vh] w-[80vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(45,212,191,0.16)_0%,transparent_65%)] blur-3xl" />

      <div className="mx-auto max-w-3xl">
        <motion.div
          initial={{ y: 24, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-medium text-emerald-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            {profile.availability}
          </span>
          <h2 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Let&apos;s Work Together
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Have a project in mind, a role to fill, or just want to say hi? My
            inbox is always open.
          </p>
        </motion.div>

        <motion.div
          initial={{ y: 28, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-10 grid gap-6 rounded-3xl border border-white/8 bg-card/50 p-6 backdrop-blur-sm sm:p-8 md:grid-cols-5"
        >
          {/* info column */}
          <div className="md:col-span-2">
            <h3 className="text-lg font-semibold text-white">Get in touch</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              I usually respond within 24 hours.
            </p>

            <div className="mt-6 space-y-4">
              <a
                href={profile.socials.email}
                className="group flex items-center gap-3 text-sm text-muted-foreground transition-colors hover:text-primary"
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 transition-colors group-hover:border-primary/40">
                  <Mail className="h-4 w-4" />
                </span>
                <span className="truncate">{profile.email}</span>
              </a>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5">
                  <MapPin className="h-4 w-4" />
                </span>
                {profile.location}
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              {[
                { href: profile.socials.github, icon: Github, label: "GitHub" },
                { href: profile.socials.linkedin, icon: Linkedin, label: "LinkedIn" },
              ].map(({ href, icon: Icon, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-muted-foreground transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:text-primary"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* form column */}
          <form onSubmit={onSubmit} className="space-y-4 md:col-span-3">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-xs text-muted-foreground">
                  Name
                </Label>
                <Input
                  id="name"
                  name="name"
                  placeholder="Your name"
                  className="rounded-xl border-white/10 bg-white/5 text-foreground placeholder:text-muted-foreground/60 focus-visible:border-primary/50 focus-visible:ring-primary/20"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs text-muted-foreground">
                  Email
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  className="rounded-xl border-white/10 bg-white/5 text-foreground placeholder:text-muted-foreground/60 focus-visible:border-primary/50 focus-visible:ring-primary/20"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="message" className="text-xs text-muted-foreground">
                Message
              </Label>
              <Textarea
                id="message"
                name="message"
                rows={5}
                placeholder="Tell me about your project or just say hi..."
                className="resize-none rounded-xl border-white/10 bg-white/5 text-foreground placeholder:text-muted-foreground/60 focus-visible:border-primary/50 focus-visible:ring-primary/20"
              />
            </div>
            <Button
              type="submit"
              disabled={submitting}
              className="group w-full gap-2 rounded-xl bg-primary py-2.5 text-primary-foreground hover:bg-primary/90 sm:w-auto"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Sending...
                </>
              ) : (
                <>
                  Send Message
                  <Send className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </>
              )}
            </Button>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground/70">
              <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
              No spam, ever. Your details stay private.
            </p>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
