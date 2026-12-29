import Link from "next/link";
import { FaInstagram, FaLinkedin, FaYoutube } from "react-icons/fa";
import Logo from "@/components/brand/Logo";
import { getT } from "@/lib/i18n/server";

/** Add your pages here, such as "https://www.instagram.com/yourname". Empty ones stay hidden. */
const socialLinks = [
  { name: "Instagram", href: "", Icon: FaInstagram },
  { name: "LinkedIn", href: "", Icon: FaLinkedin },
  { name: "YouTube", href: "", Icon: FaYoutube },
];

const columns = [
  { title: "Learn", links: [["Courses", "/coursescategory"], ["Learning paths", "/paths"], ["Check a certificate", "/certificates"]] },
  { title: "F-Shujaa", links: [["About Us", "/about"], ["Teach on F-Shujaa", "/teach"], ["Contact us", "/contact"], ["Privacy", "/privacy"], ["Terms of use", "/terms"]] },
];

const Footer = async () => {
  const t = await getT();
  return (
    <footer className="no-print mt-16 bg-paint-dark text-white">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-12 sm:grid-cols-[1.4fr_1fr_1fr] md:px-8">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-[32ch] text-white/80">{t("Tech skills for young people in Kenya's informal settlements.")}</p>
          <p>
            <a href="mailto:futureshujaa@gmail.com" className="inline-block py-1 underline underline-offset-4">futureshujaa@gmail.com</a><br />
            <a href="tel:+254706123513" className="inline-block py-1 underline underline-offset-4">0706 123 513</a>
          </p>
          <div className="flex gap-4">
            {socialLinks.filter(({ href }) => href).map(({ name, href, Icon }) => (
              <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={name}><Icon className="text-2xl" /></a>
            ))}
          </div>
        </div>
        {columns.map(({ title, links }) => (
          <nav key={title} aria-label={t(title)}>
            <p className="font-bold">{t(title)}</p>
            <ul className="mt-2">
              {links.map(([label, href]) => <li key={href}><Link href={href} className="inline-block py-2 text-white/80 hover:text-white hover:underline">{t(label)}</Link></li>)}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
};

export default Footer;
