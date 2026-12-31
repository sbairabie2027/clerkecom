import React from "react";
import { assets } from "@/assets/assets";
import Image from "next/image";
import Link from "next/link";

const Footer = () => {
  return (
    <footer>
      <div className="flex flex-col md:flex-row items-start justify-center px-6 md:px-16 lg:px-32 gap-10 py-14 border-b border-gray-500/30 text-gray-500">
        <div className="w-4/5">
          <Image className="w-28 md:w-32" src={assets.logo} alt="logo" />
          <p className="mt-6 text-sm">
            {`Sassi Shop is your trusted online store for the latest tech products.
From smartphones and laptops to headphones and accessories, we’ve got you covered.
We guarantee secure checkout, fast delivery, and excellent customer support.
Shop smarter and faster with Sassi Shop – technology made simple..`}
          </p>
        </div>

        <div className="w-1/2 flex items-center justify-start md:justify-center">
          <div>
            <h2 className="font-medium text-gray-900 mb-5">Company</h2>
            <ul className="text-sm space-y-2">
              <li>
                <Link className="hover:underline transition" href="/">Home</Link>
              </li>
              <li>
                <Link className="hover:underline transition" href="/all-products">shop</Link>
              </li>
              <li>
                <Link className="hover:underline transition" href="/about-us">About Us</Link>
              </li>
              <li>
                <Link className="hover:underline transition" href="/contact">Contact</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="w-1/2 flex items-start justify-start md:justify-center">
          <div>
            <h2 className="font-medium text-gray-900 mb-5">Get in touch</h2>
            <div className="text-sm space-y-2">
              <p>+212-629-400-699</p>
              <p>sassianasdev@gmail.com</p>
            </div>
          </div>
        </div>
      </div>
      <p className="py-4 text-center text-xs md:text-sm">
        Copyright {new Date().getFullYear()} © SassiAnas All Right Reserved.
      </p>
    </footer>
  );
};

export default Footer;