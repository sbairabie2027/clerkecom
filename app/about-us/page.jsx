'use client'
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Image from "next/image";
import { assets } from "@/assets/assets";

const AboutUs = () => {
    return (
        <>
            <Navbar />
            <div className="px-6 md:px-16 lg:px-32 py-16 flex flex-col md:flex-row justify-between items-center motion-preset-focus">
                <div className="max-w-xl">
                    <p className="text-2xl md:text-3xl text-gray-500 mb-6">
                        À propos de <span className="font-semibold text-rose-600">RS Wolf Nutrition</span>
                    </p>
                    <p className="text-gray-600 leading-relaxed mb-4">
                        RS Wolf Nutrition est votre boutique de confiance à Meknès spécialisée dans{' '}
                        <span className="text-rose-600">les protéines, gainers, créatines et compléments alimentaires</span>.
                        Notre mission est de rendre la nutrition sportive simple, fiable et accessible grâce à des
                        produits authentiques et une livraison rapide à domicile.
                    </p>
                    <p className="text-gray-600 leading-relaxed">
                        Créée pour accompagner tous les sportifs, RS Wolf Nutrition s&apos;engage sur
                        la qualité, la transparence et la proximité.
                    </p>
                </div>
                <Image
                    className="md:ml-16 mt-10 md:mt-0 w-96 motion-scale-in-0 duration-[6s]"
                    src={assets.about_us}
                    alt="À propos de RS Wolf Nutrition"
                />
            </div>
            <Footer />
        </>
    )
}

export default AboutUs;