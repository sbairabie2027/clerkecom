import React from "react";
import { assets } from "@/assets/assets";
import Image from "next/image";
import { useAppContext } from "@/context/AppContext";

const products = [
  {
    id: 1,
    image: assets.girl_with_headphone_image,
    title: "Protéines & Récupération",
    description:
      "Formules whey et isolats pour soutenir la masse musculaire après l'effort.",
    path: "/all-products/whey-protein",
  },
  {
    id: 2,
    image: assets.girl_with_earphone_image,
    title: "Énergie & Focus",
    description:
      "Pré-entraînements, créatine et acides aminés pour vos séances intenses.",
    path: "/all-products/whey-isolate",
  },
  {
    id: 3,
    image: assets.boy_with_laptop_image,
    title: "Prise de Masse",
    description:
      "Gainers riches en calories et nutriments essentiels pour dépasser vos paliers.",
    path: "/all-products/gainers",
  },
];

const FeaturedProduct = () => {
  const { router } = useAppContext();

  return (
    <div className="mt-14">
      <div className="flex flex-col items-center">
        <p className="text-3xl font-medium">Produits phares</p>
        <div className="w-28 h-0.5 bg-rose-600 mt-2"></div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-14 mt-12">
        {products.map(({ id, image, title, description, path }) => (
          <div key={id} className="relative group">
            <Image
              src={image}
              alt={title}
              className="group-hover:brightness-75 transition duration-300 w-full h-auto object-cover"
            />
            <div className="group-hover:-translate-y-4 transition duration-300 absolute bottom-8 left-8 text-white space-y-2">
              <p className="font-medium text-xl lg:text-2xl">{title}</p>
              <p className="text-sm lg:text-base leading-5 max-w-60">
                {description}
              </p>
              <button
                onClick={() => router.push(path)}
                className="flex items-center gap-1.5 bg-rose-600 px-4 py-2 rounded"
              >
                Découvrir
                <Image
                  className="h-3 w-3"
                  src={assets.redirect_icon}
                  alt="Icône de redirection"
                />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FeaturedProduct;