"use client";

import { useT } from "@/lib/i18n/client";
import { useAuth } from "@clerk/nextjs";
import axios from "axios";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/formatPrice";
import { errorMessage } from "@/lib/errorMessage";

const EnrollButton = ({ courseId, price }: { courseId: string; price: number | null }) => {
  const t = useT();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const { isSignedIn } = useAuth();
  const isFree = !price || price <= 0;

  const onClick = async () => {
    if (!isSignedIn) {
      window.location.assign(`/sign-in?redirect_url=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    try {
      setIsLoading(true);
      if (isFree) {
        await axios.post(`/api/courses/${courseId}/enroll`);
        toast.success(t("You're enrolled!"));
        router.refresh();
        setIsLoading(false);
      } else {
        const res = await axios.post(`/api/courses/${courseId}/checkout`);
        window.location.assign(res.data.url);
      }
    } catch (err) {
      console.log("Failed to enroll", err);
      toast.error(t(errorMessage(err)));
      setIsLoading(false);
    }
  };

  return (
    <Button size="lg" onClick={onClick} disabled={isLoading}>
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : isFree ? (
        t("Enroll for free")
      ) : (
        t("Buy course for {price}", { price: formatPrice(price) })
      )}
    </Button>
  );
};

export default EnrollButton;
