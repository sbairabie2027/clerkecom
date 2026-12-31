'use client'

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { assets } from "@/assets/assets";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const NotFound = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const gridSize = 40;
    const cellSize = 2;
    const gap = gridSize - cellSize;
    let time = 0;
    
    const drawGrid = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const cols = Math.ceil(canvas.width / gridSize);
      const rows = Math.ceil(canvas.height / gridSize);
      
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const x = i * gridSize + gap / 2;
          const y = j * gridSize + gap / 2;
          
          // Create wave effect based on position and time
          const distance = Math.sqrt(
            Math.pow(x - canvas.width / 2, 2) + 
            Math.pow(y - canvas.height / 2, 2)
          );
          
          const wave = Math.sin(distance * 0.01 - time * 0.02) * 0.5 + 0.5;
          const pulse = Math.sin(time * 0.03 + i * 0.1 + j * 0.1) * 0.3 + 0.7;
          
          // Create gradient effect
          const intensity = wave * pulse;
          
          if (intensity > 0.3) {
            const opacity = intensity * 0.6;
            const hue = 120 + intensity * 20; // Green range
            
            ctx.fillStyle = `hsla(${hue}, 70%, 50%, ${opacity})`;
            ctx.fillRect(x, y, cellSize, cellSize);
            
            // Add glow effect for brighter cells
            if (intensity > 0.7) {
              ctx.shadowBlur = 10;
              ctx.shadowColor = `hsla(${hue}, 70%, 50%, ${opacity * 0.5})`;
              ctx.fillRect(x, y, cellSize, cellSize);
              ctx.shadowBlur = 0;
            }
          }
        }
      }
      
      time += 1;
      requestAnimationFrame(drawGrid);
    };
    
    drawGrid();
    
    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <>
      <Navbar />
      <div className="relative px-6 md:px-16 lg:px-32 py-20 min-h-screen flex items-center justify-center">
        <canvas 
          ref={canvasRef}
          className="absolute inset-0 top-0 left-0 w-full h-full pointer-events-none"
          style={{ zIndex: -1 }}
        />
        <div className="text-center space-y-8 max-w-2xl mx-auto relative z-10">
          {/* 404 Number */}
          <div className="relative">
            <h1 className="text-8xl md:text-9xl font-bold text-gray-200 select-none">
              404
            </h1>
            <div className="absolute inset-0 flex items-center justify-center">
              <Image
                className="w-32 h-32 md:w-40 md:h-40 opacity-50"
                src={assets.logo}
                alt="Sassi Shop Logo"
              />
            </div>
          </div>

          {/* Error Message */}
          <div className="space-y-4">
            <h2 className="text-2xl md:text-3xl font-semibold text-gray-900">
              Oops! Page Not Found
            </h2>
            <p className="text-gray-600 max-w-md mx-auto">
              The page you're looking for seems to have vanished into the digital void. 
              Don't worry, even the best tech can have its moments!
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              href="/"
              className="flex items-center gap-2 px-6 py-3.5 bg-rose-500 text-white hover:bg-rose-600 transition rounded-full"
            >
              <Image className="h-3 w-3" src={assets.redirect_icon} alt="Redirect Icon" />
              Back to Home
            </Link>
            
            <Link
              href="/all-products"
              className="flex items-center gap-2 px-6 py-3.5 bg-gray-100 text-gray-800/80 hover:bg-gray-200 transition rounded-full"
            >
              Browse Products
            </Link>
          </div>

          {/* Helpful Links */}
          <div className="pt-8 border-t border-gray-200">
            <p className="text-sm text-gray-500 mb-4">Looking for something specific?</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/all-products"
                className="text-sm text-gray-600 hover:text-gray-900 transition underline"
              >
                Shop All Products
              </Link>
              <span className="text-gray-400">•</span>
              <Link
                href="/about-us"
                className="text-sm text-gray-600 hover:text-gray-900 transition underline"
              >
                About Us
              </Link>
              <span className="text-gray-400">•</span>
              <Link
                href="/contact"
                className="text-sm text-gray-600 hover:text-gray-900 transition underline"
              >
                Contact Support
              </Link>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default NotFound;
