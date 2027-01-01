'use client'
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Image from "next/image";
import { assets } from "@/assets/assets";
import toast from "react-hot-toast";

import React from "react";
import { FaFacebookF, FaInstagram } from "react-icons/fa6";
import { FiCopy, FiMail, FiPhone } from "react-icons/fi";

const contactInfo = [
  { label: "E-mail", value: "contact@rswolfnutrition.ma", Icon: FiMail },
  { label: "Téléphone", value: "+212 675-861428", Icon: FiPhone },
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

const ContactUs = () => {
  const handleCopy = async (value, label) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copié !`);
    } catch {
      toast.error("Impossible de copier.");
    }
  };

  return (
    <>
      <Navbar />
      <div className="px-6 md:px-16 lg:px-32 py-16 flex flex-col md:flex-row justify-between items-center motion-preset-focus">
        <div className="w-full max-w-md space-y-6">
          <p className="text-2xl md:text-3xl text-gray-500">
            Contactez-<span className="font-semibold text-rose-600">nous</span>
          </p>
          <p className="text-gray-400 text-sm">
            Contactez-nous directement par e-mail ou par téléphone. Cliquez pour
            copier !
          </p>

          {contactInfo.map(({ label, value, Icon }) => (
            <button
              type="button"
              key={label}
              onClick={() => handleCopy(value, label)}
              className="w-full text-left flex items-center gap-4 p-4 border border-gray-400/30 rounded cursor-pointer hover:border-rose-500 hover:bg-rose-50 transition group"
            >
              <span className="p-2 bg-rose-100 rounded-full">
                <Icon className="w-5 h-5 text-rose-600" aria-hidden="true" />
              </span>
              <span className="flex-1">
                <span className="block text-xs text-gray-400">{label}</span>
                <span className="block text-gray-700 font-medium">{value}</span>
              </span>
              <FiCopy
                className="w-4 h-4 text-gray-300 group-hover:text-rose-500 transition"
                aria-hidden="true"
              />
            </button>
          ))}

          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-400">Suivez-nous</span>
            {socialLinks.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-100 text-rose-600 transition hover:bg-rose-600 hover:text-white"
              >
                <Icon size={18} aria-hidden="true" />
              </a>
            ))}
          </div>

          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3311.6039548255703!2d-5.551288624290219!3d33.89985237321507!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xda045a4204f5e41%3A0x69964e4240cbb79e!2sRs%20wolf%20Nutrition!5e0!3m2!1sfr!2sma!4v1798826885858!5m2!1sfr!2sma"
            title="RS Wolf Nutrition sur Google Maps"
            className="w-full h-72 md:h-80 rounded border border-gray-400/30"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>

        <Image
          className="md:ml-16 mt-10 md:mt-0 w-96 motion-scale-in-0 duration-[6s]"
          src={assets.contact_us}
          alt="Contactez RS Wolf Nutrition"
        />
      </div>
      <Footer />
    </>
  );
};

export default ContactUs;