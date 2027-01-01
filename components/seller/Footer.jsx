import React from "react";
import { assets } from "@/assets/assets";
import Image from "next/image";

const Footer = () => {
  return (
    <div className="flex md:flex-row flex-col-reverse items-center justify-between text-left w-full px-10">
      <div className="flex items-center gap-4">
        <Image className="hidden md:block" src={assets.logo} alt="logo" />
        <div className="hidden md:block h-7 w-px bg-gray-500/60"></div>
        <p className="py-4 text-center text-xs md:text-sm text-gray-500">
          Copyright {new Date().getFullYear()} ©  RS Wolf Nutrition. Tous droits réservés.
        </p>
      </div>
      <div className="flex items-center gap-3">
        {/* <a href="#">
          <Image src={assets.facebook_icon} alt="facebook_icon" />
        </a> */}
        {/* <a href="https://www.linkedin.com/in/sassi-anas-56a7593a6" target="_blank">
          <Image src={assets.linkdin_icon} alt="linkdin_icon" />
        </a> */}
        {/* <a href="https://www.instagram.com/_sassi_anas_/" target="_blank">
          <Image src={assets.instagram_icon} alt="instagram_icon" />
        </a> */}
      </div>
    </div>
  );
};

export default Footer;