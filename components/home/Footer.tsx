"use client";

import { useT } from "@/lib/i18n/client";
import Link from "next/link";
import React from "react";
import { FaInstagram, FaLinkedin, FaYoutube } from "react-icons/fa";

/** Add your pages here, such as "https://www.instagram.com/yourname". Empty ones stay hidden. */
const socialLinks = [
  { name: "Instagram", href: "", Icon: FaInstagram },
  { name: "LinkedIn", href: "", Icon: FaLinkedin },
  { name: "YouTube", href: "", Icon: FaYoutube },
];

const Footer: React.FC = () => {
  const t = useT();
  return (
    <>
      <div className="bg-gray-50 w-full flex md:flex-row flex-col justify-around items-start p-10">
        <div className="p-2">
          <ul>
            <p className="text-gray-800 font-bold text-xl pb-4">
              F-<span className="text-shujaa hover:text-shujaa-dark">Shujaa</span>
            </p>
            <div className="flex gap-4 pb-3">
              {socialLinks.filter(({ href }) => href).map(({ name, href, Icon }) => (
                <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={name}><Icon className="text-xl hover:text-shujaa-dark" /></a>
              ))}
            </div>
          </ul>
        </div>
        <div className="p-2">
          <ul>
            <p className="text-gray-800 font-bold text-lg pb-2">{t("Sections")}</p>
            {[["Home", "/"], ["Courses", "/coursescategory"], ["Learning paths", "/paths"], ["Teach on F-Shujaa", "/teach"], ["Contact us", "/contact"], ["Privacy", "/privacy"], ["Terms of use", "/terms"]].map(([label, href]) => (
              <li key={href} className="text-gray-500 text-sm pb-1 font-semibold">
                <Link href={href} className="hover:text-shujaa-dark">{t(label)}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="p-2">
          <ul>
            <p className="text-gray-800 font-bold text-lg pb-2">{t("Contact Us")}</p>
            <li className="text-gray-500 text-sm pb-1 font-semibold hover:text-shujaa-dark cursor-pointer">
              <a href="mailto:futureshujaa@gmail.com">futureshujaa@gmail.com</a>
            </li>
            <li className="text-gray-500 text-sm pb-1 font-semibold hover:text-shujaa-dark cursor-pointer">
              <a href="tel:+254706123513">0706 123 513</a>
            </li>
          </ul>
        </div>
      </div>
      <div className="flex flex-col justify-center items-center text-center p-3 bg-gray-50">
        <h1 className="text-gray-800 text-sm font-semibold">
          © {new Date().getFullYear()} {t("All rights reserved")}
        </h1>
      </div>
    </>
  );
};

export default Footer;
