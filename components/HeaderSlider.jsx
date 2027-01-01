import React, { useState, useEffect } from "react";
import { assets } from "@/assets/assets";
import Image from "next/image";
import Link from "next/link";

const HeaderSlider = () => {
  const sliderData = [
    {
      id: 1,
      title: "Whey Protein Premium - Construisez du muscle sec plus vite !",
      offer: "Offre limitée -30 %",
      buttonText1: "Whey Protein",
      buttonText2: "Voir plus",
      imgSrc: assets.header_macbook_image,
      path: "/all-products/whey-concentree",
    },
    {
      id: 2,
      title: "Whey Isolate Rapide - Des résultats sérieux dès maintenant !",
      offer: "Stock limité, dépêchez-vous !",
      buttonText1: "Whey Isolate",
      buttonText2: "Voir plus",
      imgSrc: assets.header_playstation_image,
      path: "/all-products/whey-isolate",
    },
    {
      id: 3,
      title: "Optimisez votre prise de masse - Gainers haute énergie !",
      offer: "Offre exclusive -40 %",
      buttonText1: "Gainers",
      buttonText2: "Voir plus",
      imgSrc: assets.header_headphone_image,
      path: "/all-products/gainers",
    },
  ];

  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % sliderData.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [sliderData.length]);

  const handleSlideChange = (index) => {
    setCurrentSlide(index);
  };

  return (
    <div className="overflow-hidden relative w-full motion-preset-focus motion-delay-300">
      <div
        className="flex transition-transform duration-700 ease-in-out"
        style={{
          transform: `translateX(-${currentSlide * 100}%)`,
        }}
      >
        {sliderData.map((slide, index) => (
          <div
            key={slide.id}
            className="flex flex-col-reverse md:flex-row items-center justify-between bg-[#E6E9F2] px-6 py-12 md:px-14 md:py-20 lg:px-24 lg:py-24 min-w-full md:min-h-[540px]"
          >
            <div className="md:pl-8 mt-10 md:mt-0 max-w-2xl">
              <p className="md:text-base text-rose-600 pb-1">{slide.offer}</p>
              <h1 className="max-w-2xl text-3xl font-semibold md:text-[48px] md:leading-[56px] lg:text-[56px] lg:leading-[64px]">
                {slide.title}
              </h1>
              <div className="flex items-center mt-4 md:mt-6">
                <Link href={slide.path}>
                  <button className="md:px-10 px-7 md:py-3 py-2.5 bg-rose-600 rounded text-white font-medium">
                    {slide.buttonText1}
                  </button>
                </Link>
                <Link href="/all-products">
                  <button className="group flex items-center gap-2 px-6 py-2.5 font-medium">
                    {slide.buttonText2}
                    <Image
                      className="group-hover:translate-x-1 transition"
                      src={assets.arrow_icon}
                      alt="Flèche"
                    />
                  </button>
                </Link>
              </div>
            </div>
            <div className="flex items-center flex-1 justify-center">
              <Image
                className="w-52 md:w-80 lg:w-96"
                src={slide.imgSrc}
                alt={`Diapositive ${index + 1}`}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-center gap-2 mt-8">
        {sliderData.map((_, index) => (
          <div
            key={index}
            onClick={() => handleSlideChange(index)}
            className={`h-2 w-2 rounded-full cursor-pointer ${
              currentSlide === index ? "bg-rose-600" : "bg-gray-500/30"
            }`}
          ></div>
        ))}
      </div>
    </div>
  );
};

export default HeaderSlider;