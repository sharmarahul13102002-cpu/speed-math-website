import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { ArrowUpRight } from "lucide-react";
import { CHECK_LEVEL_URL } from "@/lib/siteData";

export default function CheckLevelButton({ size = "lg", variant = "default", className = "" }) {
  const go = () => {
    if (CHECK_LEVEL_URL) window.open(CHECK_LEVEL_URL, "_blank", "noopener");
    else toast({ title: "Level test opening soon", description: "Enroll now and our team will share the test with you." });
  };
  return (
    <Button size={size} variant={variant} onClick={go} className={`rounded-full ${className}`}>
      Check your level <ArrowUpRight className="w-4 h-4 ml-1" />
    </Button>
  );
}