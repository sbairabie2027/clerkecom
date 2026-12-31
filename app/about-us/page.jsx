'use client'
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Image from "next/image";
import { assets } from "@/assets/assets";

const AboutUs = () => {
    return (
        <>
            <Navbar />
            <div className="px-6 md:px-16 lg:px-32 py-16 flex flex-col md:flex-row justify-between items-center motion-preset-focus  ">
                <div className="max-w-xl">
                    <p className="text-2xl md:text-3xl text-gray-500 mb-6">
                        About <span className="font-semibold text-rose-600">Sassi Shop</span>
                    </p>
                    <p className="text-gray-600 leading-relaxed mb-4">
                        Sassi Shop is your trusted online
                        marketplace for <span className="text-rose-600">earphones, mobiles, and laptops</span>.
                        Our mission is to make shopping easy, fast, and reliable through quality
                        products and home delivery.
                    </p>
                    <p className="text-gray-600 leading-relaxed">
                        Founded and developed by Anas Sassi, Sassi Shop
                        was created to simplify the way people buy online. We stand for
                         convenience, trust, and quality
                    </p>
                </div>
                <Image
                    className="md:ml-16 mt-10 md:mt-0 w-96  motion-scale-in-0 duration-[6s]"
                    src={assets.about_us}
                    alt="about_image"
                />
            </div>
            <Footer />
        </>
    )
}

export default AboutUs;
