
import { useState } from "react";
import { Link } from "react-router";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  MessageCircle,
  ArrowRight,
  Headphones,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { submitContactMessage } from "@/lib/actions";

const contactMethods = [
  {
    icon: Mail,
    title: "Email Us",
    description: "Send us an email anytime.",
    value: "uniqueco0001@gmail.com",
   href: "https://mail.google.com/mail/?view=cm&fs=1&to=uniqueco0001@gmail.com&su=Contact%20UNIQUECO",
  },
  {
    icon: MessageCircle,
    title: "Chat with Us",
    description: "Chat directly with our team on WhatsApp.",
    value: "+234 802 822 7712",
    href: "https://wa.me/2348028227712",
  },
  {
    icon: MapPin,
    title: "Visit Us",
    description: "Our business location.",
    value: "FUTA South Gate, Akure, Ondo State, Nigeria",
    href: "https://www.google.com/maps/search/?api=1&query=FUTA+South+Gate%2C+Akure%2C+Ondo+State%2C+Nigeria",
  },
];

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [notice, setNotice] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setNotice("");
  }

  const handleSubmit = async (event) => {
  event.preventDefault();

  setNotice("Sending your message...");

  try {
    await submitContactMessage(form);

    setNotice(
      "Thank you for contacting UNIQUECO! Your message has been sent successfully. We'll get back to you soon."
    );

    setForm({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
  } catch (error) {
    console.error("Contact submission error:", error);

    setNotice(
      error.message || "Unable to send your message. Please try again."
    );
  }
};

  return (
    <main className="min-h-screen bg-[#F5F7FB]">
      {/* Hero */}
      <section className="bg-[#0B1F3A] px-4 py-16 text-white sm:px-6 lg:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-blue-100">
              <MessageCircle className="h-4 w-4" />
              We're here to help
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              Contact Us
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
              Have a question about an order, a product, or your shopping
              experience? We'd love to hear from you.
            </p>
          </div>
        </div>
      </section>

      {/* Contact information and form */}
      <section className="px-4 py-12 sm:px-6 lg:py-16">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          {/* Contact information */}
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-[#0B1F3A]">
                Get in touch
              </h2>

              <p className="mt-3 leading-7 text-slate-600">
                Choose the contact method that works best for you. Our team
                is here to help with your UNIQUECO shopping experience.
              </p>
            </div>

            <div className="space-y-4">
              {contactMethods.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#155EEF]">
                      <Icon className="h-5 w-5" />
                    </div>

                    <div className="min-w-0">
                      <h3 className="font-semibold text-[#0B1F3A]">
                        {item.title}
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        {item.description}
                      </p>

                      {item.href ? (
                        <a
                          href={item.href}
                          className="mt-2 inline-block break-words text-sm font-medium text-[#155EEF] hover:underline"
                        >
                          {item.value}
                        </a>
                      ) : (
                        <p className="mt-2 break-words text-sm font-medium text-slate-700">
                          {item.value}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-2xl bg-blue-50 p-5">
              <div className="flex items-start gap-3">
                <Clock className="mt-1 h-5 w-5 shrink-0 text-[#155EEF]" />

                <div>
                  <h3 className="font-semibold text-[#0B1F3A]">
                    Support hours
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    We’re available 24/7 to assist you with your shopping needs.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact form */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            <div className="mb-7">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#155EEF]">
                <Headphones className="h-6 w-6" />
              </div>

              <h2 className="text-2xl font-bold text-[#0B1F3A]">
                Send us a message
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Fill in the details below and tell us how we can help.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <label
                    htmlFor="contact-name"
                    className="text-sm font-medium text-slate-700"
                  >
                    Full name
                  </label>

                  <Input
                    id="contact-name"
                    name="name"
                    placeholder="Your full name"
                    value={form.name}
                    onChange={handleChange}
                    autoComplete="name"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="contact-email"
                    className="text-sm font-medium text-slate-700"
                  >
                    Email address
                  </label>

                  <Input
                    id="contact-email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="contact-subject"
                  className="text-sm font-medium text-slate-700"
                >
                  Subject
                </label>

                <Input
                  id="contact-subject"
                  name="subject"
                  placeholder="How can we help?"
                  value={form.subject}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="contact-message"
                  className="text-sm font-medium text-slate-700"
                >
                  Message
                </label>

                <Textarea
                  id="contact-message"
                  name="message"
                  placeholder="Write your message here..."
                  value={form.message}
                  onChange={handleChange}
                  rows={6}
                  className="resize-y"
                  required
                />
              </div>

              {notice && (
                <div
                  role="status"
                  className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-800"
                >
                  {notice}
                </div>
              )}

              <Button
                type="submit"
                className="h-12 w-full bg-[#155EEF] hover:bg-[#124ECC] sm:w-auto"
              >
                Send Message
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>

              <p className="text-xs leading-5 text-slate-500">
                Your message will be submitted securely to our team. We’ll review your
                inquiry and get back to you as soon as possible.
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* FAQ link */}
      <section className="px-4 pb-16 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              Looking for a quick answer?
            </h2>

            <p className="mt-2 text-sm text-slate-600">
              Visit our frequently asked questions page for helpful information.
            </p>
          </div>

          <Button asChild variant="outline">
            
<Link         
  to="/faqs"
  className="inline-flex !flex-row !flex-nowrap items-center justify-center gap-1.5  px-3 py-2 text-xs font-semibold  sm:text-sm"
>
  <span className="inline-block whitespace-nowrap">View FAQs</span>
  <ArrowRight
    className="!block !h-4 !w-4 shrink-0"
    aria-hidden="true"
  />
</Link>

          </Button>
        </div>
      </section>
    </main>
  );
}
