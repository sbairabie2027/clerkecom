"use client";
import { useEffect, useState } from "react";
import Loading from "../Loading";
import { useAppContext } from "@/context/AppContext";

export default function Load() {
  const [loading, setLoading] = useState(true);
  const { router } = useAppContext();

  useEffect(() => {
    // timer 5 seconds
    const timer = setTimeout(() => {
      setLoading(false);
      router.push("/"); // do redirect AFTER loading ends
    }, 1000);

    return () => clearTimeout(timer);
  }, [router]);

  if (loading) {
    return <Loading />;
  }

  // after redirect, you can just return null
  return null;
}
