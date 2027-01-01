import React from "react";
import { assets } from "@/assets/assets";
import Image from "next/image";
import Link from "next/link";
import { FaFacebookF, FaInstagram } from "react-icons/fa6";
import { FiMail, FiMapPin, FiPhone } from "react-icons/fi";

const companyLinks = [
  { label: "Accueil", href: "/" },
  { label: "Boutique", href: "/all-products" },
  { label: "À propos", href: "/about-us" },
  { label: "Contact", href: "/contact" },
];

const socialLinks = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/rs_wolfnutrition/",
    Icon: FaInstagram,
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/RsWolfNutrition/",
    Icon: FaFacebookF,
  },
];

const Footer = () => {
  return (
    <footer>
      <div className="flex flex-col md:flex-row items-start justify-between px-6 md:px-16 lg:px-32 gap-10 py-14 border-b border-gray-500/30 text-gray-500">
        <div className="w-full md:w-1/2">
          <Image
            className="w-28 md:w-32"
            src={assets.logo}
            alt="Logo RS Wolf Nutrition"
          />
          <p className="mt-6 text-sm">
            RS Wolf Nutrition est votre référence en nutrition sportive à
            Meknès. Des protéines whey et gainers aux créatines,
            pré-entraînements et essentiels du quotidien, nous vous
            accompagnons vers vos objectifs. Compléments authentiques,
            livraison rapide au Maroc et conseils directs.
          </p>

          <div className="mt-6 flex gap-3">
            {socialLinks.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-500/30 text-gray-700 transition hover:bg-gray-900 hover:text-white"
              >
                <Icon size={18} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h2 className="font-medium text-gray-900 mb-5">Entreprise</h2>
          <ul className="text-sm space-y-2">
            {companyLinks.map(({ label, href }) => (
              <li key={href}>
                <Link className="hover:underline transition" href={href}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-medium text-gray-900 mb-5">Contactez-nous</h2>
          <ul className="text-sm space-y-3">
            <li className="flex items-center gap-3">
              <FiMapPin size={16} aria-hidden="true" />
              Meknès, Maroc
            </li>
            <li>
              <a
                className="flex items-center gap-3 hover:text-gray-900 transition"
                href="tel:+212675861428"
              >
                <FiPhone size={16} aria-hidden="true" />
                +212 675-861428
              </a>
            </li>
            <li>
              <a
                className="flex items-center gap-3 hover:text-gray-900 transition"
                href="mailto:sbairabie181@gmail.com"
              >
                <FiMail size={16} aria-hidden="true" />
                sbairabie181@gmail.com
              </a>
            </li>
          </ul>
        </div>
      </div>
      <p className="py-4 text-center text-xs md:text-sm">
        Copyright {new Date().getFullYear()} © RS Wolf Nutrition. Tous droits
        réservés.
      </p>
    </footer>
  );
};

export default Footer;