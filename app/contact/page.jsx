'use client'
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Image from "next/image";
import { assets } from "@/assets/assets";
import toast from "react-hot-toast";

import React, { useState } from 'react';
import emailjs from '@emailjs/browser';

export const Contact = () => {
  const [formData, setFormData] = useState({
    user_name: '',
    user_email: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);

  const sendEmail = (e) => {
    e.preventDefault();
    setLoading(true);

    emailjs
      .send(
        'service_jooerpo',
        'template_hppnteo',
        {
          user_name: formData.user_name,
          user_email: formData.user_email,
          message: formData.message,
        },
        'FO0WKTlfmMfylOYHt'
      )
      .then(
        () => {
          toast.success("Message sent successfully!");
          setFormData({ user_name: '', user_email: '', message: '' });
          setLoading(false);
        },
        (error) => {
          console.error('EmailJS Error:', error);
          toast.error("Failed to send message. Try again.");
          setLoading(false);
        }
      );
  };

  return (
    <form onSubmit={sendEmail} className="space-y-3 w-full">
      <input
        required
        className="px-2 py-2.5 focus:border-rose-500 transition border border-gray-500/30 rounded outline-none w-full text-gray-500 text-sm"
        type="text"
        name="user_name"
        placeholder="Your name"
        value={formData.user_name}
        onChange={(e) => setFormData({ ...formData, user_name: e.target.value })}
      />

      <input
        required
        className="px-2 py-2.5 focus:border-rose-500 transition border border-gray-500/30 rounded outline-none w-full text-gray-500 text-sm"
        type="email"
        placeholder="Your email"
        name="user_email"
        value={formData.user_email}
        onChange={(e) => setFormData({ ...formData, user_email: e.target.value })}
      />

      <textarea
        required
        rows={4}
        className="px-2 py-2.5 focus:border-rose-500 transition border border-gray-500/30 rounded outline-none w-full text-gray-500 text-sm resize-none"
        placeholder="Your message"
        name="message"
        value={formData.message}
        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
      />

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-rose-600 text-white py-3 hover:bg-rose-700 uppercase transition duration-150 disabled:opacity-50 text-sm font-medium"
      >
        {loading ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
};

const ContactUs = () => {

    const contactInfo = [
        {
            label: "Email",
            value: "sassianasdev@gmail.com",
            icon: (
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
            ),
        },
        {
            label: "Phone",
            value: "+21269400699",
            icon: (
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
            ),
        },
    ];

    const handleCopy = (value, label) => {
        navigator.clipboard.writeText(value);
        toast.success(`${label} copied!`);
    };

    return (
        <>
            <Navbar />
            <div className="px-6 md:px-16 lg:px-32 py-16 flex flex-col md:flex-row justify-between items-center motion-preset-focus">
                
                <div className="w-full max-w-md space-y-6">
                    <p className="text-2xl md:text-3xl text-gray-500">
                        Contact <span className="font-semibold text-rose-600">Us</span>
                    </p>
                    <p className="text-gray-400 text-sm">
                        Reach out to us directly via email or phone. Click to copy!
                    </p>

                    {contactInfo.map((item) => (
                        <div
                            key={item.label}
                            onClick={() => handleCopy(item.value, item.label)}
                            className="flex items-center gap-4 p-4 border border-gray-400/30 rounded cursor-pointer hover:border-rose-500 hover:bg-rose-50 transition group"
                        >
                            <div className="p-2 bg-rose-100 rounded-full">
                                {item.icon}
                            </div>
                            <div className="flex-1">
                                <p className="text-xs text-gray-400">{item.label}</p>
                                <p className="text-gray-700 font-medium">{item.value}</p>
                            </div>
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="w-4 h-4 text-gray-300 group-hover:text-rose-500 transition"
                                fill="none" viewBox="0 0 24 24" stroke="currentColor"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                        </div>
                    ))}
                    
                    <Contact />
                </div>

                <Image
                    className="md:ml-16 mt-10 md:mt-0 w-96 motion-scale-in-0 duration-[6s]"
                    src={assets.contact_us}
                    alt="contact_image"
                />

            </div>
            <Footer />
        </>
    );
};

export default ContactUs;