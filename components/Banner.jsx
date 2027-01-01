import React from "react";
import { assets } from "@/assets/assets";
import Image from "next/image";
import Link from "next/link";

const Banner = () => {
  return (
    <div className="flex flex-col md:flex-row items-center justify-between md:pl-20 py-14 md:py-0 bg-[#E6E9F2] my-16 rounded-xl overflow-hidden">
      <Image
        className="max-w-56"
        src={assets.jbl_soundbox_image}
        alt="Visuel complément RS Wolf Nutrition"
      />
      <div className="flex flex-col items-center justify-center text-center space-y-2 px-4 md:px-0">
        <h2 className="text-2xl md:text-3xl font-semibold max-w-[290px]">
          Passez au niveau supérieur
        </h2>
        <p className="max-w-[343px] font-medium text-gray-800/60">
          Protéines, créatine et packs complets — tout ce qu&apos;il faut pour
          performer
        </p>
        <Link href="/all-products/gainers">
          <button className="group flex items-center justify-center gap-1 px-12 py-2.5 bg-rose-600 rounded text-white">
            Commander
            <Image
              className="group-hover:translate-x-1 transition"
              src={assets.arrow_icon_white}
              alt="Flèche"
            />
          </button>
        </Link>
      </div>
      <Image
        className="hidden md:block max-w-80"
        src={assets.md_controller_image}
        alt="Visuel pack nutrition"
      />
      <Image
        className="md:hidden"
        src={assets.sm_controller_image}
        alt="Visuel pack nutrition mobile"
      />
    </div>
  );
};

export default Banner;