import { Link } from "react-router";
import {
  Facebook,
  Instagram,
  Youtube,
  Mail,
  MapPin,
  Phone,
  Twitter,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const shopLinks = [
  { name: "Electronics", to: "/category/electronics" },
  { name: "Fashion", to: "/category/fashion" },
  { name: "Home & Living", to: "/category/home-living" },
  { name: "Beauty", to: "/category/beauty" },
  { name: "Sports", to: "/category/sports" },
];

const supportLinks = [
  { name: "Contact Us", to: "/contact" },
  { name: "About UNIQUECO", to: "/about" },
  { name: "FAQs", to: "/faqs" },
  { name: "Shipping Information", to: "/shipping" },
  { name: "Returns & Refunds", to: "/returns" },
];

const legalLinks = [
  { name: "Privacy Policy", to: "/privacy-policy" },
  { name: "Terms & Conditions", to: "/terms" },
];

const socialLinks = [
  { name: "Facebook", icon: Facebook, href: "https://www.facebook.com/" },
  { name: "Instagram", icon: Instagram, href: "https://www.instagram.com/uniqueco001?exln=bjN2anlvcHdwY24z" },
  { name: "Twitter", icon: Twitter, href: "https://x.com/" },
  { name: "YouTube", icon: Youtube, href: "https://www.youtube.com/" },
];

function LinkList({ links }) {
  return (
    <ul className="space-y-3">
      {links.map((link) => (
        <li key={link.name}>
          <Link
            to={link.to}
            className="text-sm text-slate-300 transition-colors hover:text-white"
          >
            {link.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function ContactList() {
  
return (
<ul className="space-y-4">
  {/* Email */}
  <li className="flex items-start gap-3 text-sm text-slate-300">
    <Mail className="mt-0.5 size-4 shrink-0 text-[#6B9CFF]" />

    <a
      href="https://mail.google.com/mail/?view=cm&fs=1&to=uniqueco0001@gmail.com&su=Contact%20UNIQUECO"
      target="_blank"
      rel="noopener noreferrer"
      className="break-all transition-colors hover:text-white"
    >
      uniqueco0001@gmail.com
    </a>
  </li>

  {/* WhatsApp */}
  <li className="flex items-start gap-3 text-sm text-slate-300">
    <Phone className="mt-0.5 size-4 shrink-0 text-[#6B9CFF]" />

    <a
      href="https://wa.me/2348028227712"
      target="_blank"
      rel="noopener noreferrer"
      className="transition-colors hover:text-white"
    >
      Chat with us on WhatsApp
    </a>
  </li>

  {/* Business location */}
  <li className="flex items-start gap-3 text-sm text-slate-300">
    <MapPin className="mt-0.5 size-4 shrink-0 text-[#6B9CFF]" />
    <a
      href="https://www.google.com/maps/search/?api=1&query=FUTA+South+Gate%2C+Akure%2C+Ondo+State%2C+Nigeria"
      target="_blank"
      rel="noopener noreferrer"
      className="transition-colors hover:text-white"
    >
      Visit our store
    </a>
  </li>
</ul>

);

}

const accordionTriggerClass =
  "py-4 text-sm font-semibold text-white hover:no-underline [&>svg]:text-slate-300";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t-4 border-[#155EEF] bg-[#0B1F3A] text-white">
      <div className="mx-auto max-w-7xl px-4 pb-6 pt-10 sm:px-6 lg:px-8 lg:pt-14">
        <div className="lg:grid lg:grid-cols-5 lg:gap-10">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link
              to="/"
              className="inline-flex items-center text-2xl font-extrabold tracking-tight text-white"
            >
              UNIQUE<span className="text-[#6B9CFF]">CO</span>
            </Link>

            <p className="mt-3 max-w-md text-sm leading-6 text-slate-300 lg:mt-4 lg:leading-7">
              Your everyday shopping destination. Discover products across
              technology, fashion, home essentials, beauty, and more, all in
              one convenient place.
            </p>

            <div className="mt-5 flex gap-3 lg:mt-6">
              {socialLinks.map((social) => {
                const Icon = social.icon;

                return (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.name}
                    className="flex size-10 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:border-[#155EEF] hover:bg-[#155EEF]"
                  >
                    <Icon className="size-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Mobile: accordions */}
          <Accordion
            type="single"
            collapsible
            className="mt-8 border-t border-white/10 lg:hidden"
          >
            <AccordionItem value="shop" className="border-white/10">
              <AccordionTrigger className={accordionTriggerClass}>
                Shop
              </AccordionTrigger>
              <AccordionContent>
                <LinkList links={shopLinks} />
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="support" className="border-white/10">
              <AccordionTrigger className={accordionTriggerClass}>
                Customer Service
              </AccordionTrigger>
              <AccordionContent>
                <LinkList links={supportLinks} />
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="contact" className="border-white/10">
              <AccordionTrigger className={accordionTriggerClass}>
                Contact Us
              </AccordionTrigger>
              <AccordionContent>
                <ContactList />
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          {/* Desktop: columns */}
          <div className="hidden lg:block">
            <h3 className="font-semibold text-white">Shop</h3>
            <div className="mt-4">
              <LinkList links={shopLinks} />
            </div>
          </div>

          <div className="hidden lg:block">
            <h3 className="font-semibold text-white">Customer Service</h3>
            <div className="mt-4">
              <LinkList links={supportLinks} />
            </div>
          </div>

          <div className="hidden lg:block">
            <h3 className="font-semibold text-white">Contact Us</h3>
            <div className="mt-4">
              <ContactList />
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 flex flex-col items-center gap-3 border-t border-white/10 pt-6 text-center text-xs text-slate-400 sm:flex-row sm:justify-between sm:text-left sm:text-sm lg:mt-12">
          <p>© {currentYear} UNIQUECO. All rights reserved.</p>

          <div className="flex flex-wrap justify-center gap-x-5 gap-y-2">
            {legalLinks.map((link) => (
              <Link
                key={link.name}
                to={link.to}
                className="transition-colors hover:text-white"
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}