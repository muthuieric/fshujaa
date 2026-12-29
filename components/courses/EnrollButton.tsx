"use client";

import axios from "axios";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/formatPrice";

const EnrollButton = ({ courseId, price }: { courseId: string; price: number | null }) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const isFree = !price || price <= 0;

  const onClick = async () => {
    try {
      setIsLoading(true);
      if (isFree) {
        await axios.post(`/api/courses/${courseId}/enroll`);
        toast.success("You're enrolled!");
        router.refresh();
        setIsLoading(false);
      } else {
        const res = await axios.post(`/api/courses/${courseId}/checkout`);
        window.location.assign(res.data.url);
      }
    } catch (err) {
      console.log("Failed to enroll", err);
      toast.error("Something went wrong!");
      setIsLoading(false);
    }
  };

  return (
    <Button onClick={onClick} disabled={isLoading}>
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : isFree ? (
        "Enroll for free"
      ) : (
        `Buy course for ${formatPrice(price)}`
      )}
    </Button>
  );
};

export default EnrollButton;
