import type { Metadata } from "next";
import { Mail, MessageSquare, MapPin } from "lucide-react";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = { title: "Contact", description: "Get in touch with SportsStore." };

export default function ContactPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <header className="mb-12 max-w-2xl">
        <h1 className="text-4xl font-bold tracking-tight md:text-5xl">Get in touch</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Questions about an order, sizing, returns, or wholesale? Drop us a line — we usually reply
          within one business day.
        </p>
      </header>

      <div className="grid gap-12 lg:grid-cols-[1fr_320px]">
        <ContactForm />

        <aside className="space-y-6">
          <div className="rounded-lg border p-6">
            <Mail className="h-5 w-5 text-muted-foreground" />
            <h2 className="mt-3 text-sm font-semibold uppercase tracking-wider">Email</h2>
            <p className="mt-1 text-sm">hello@sportsstore.com</p>
          </div>
          <div className="rounded-lg border p-6">
            <MessageSquare className="h-5 w-5 text-muted-foreground" />
            <h2 className="mt-3 text-sm font-semibold uppercase tracking-wider">Live chat</h2>
            <p className="mt-1 text-sm text-muted-foreground">Mon–Fri, 9am–6pm GMT+5</p>
          </div>
          <div className="rounded-lg border p-6">
            <MapPin className="h-5 w-5 text-muted-foreground" />
            <h2 className="mt-3 text-sm font-semibold uppercase tracking-wider">Studio</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              By appointment only. Email us to schedule a visit.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
