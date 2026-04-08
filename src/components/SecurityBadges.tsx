import { Link } from "react-router-dom";
import soc2Badge from "@/assets/badges/soc2-badge.png";
import gdprBadge from "@/assets/badges/gdpr-badge.jpeg";
import ccpaBadge from "@/assets/badges/ccpa-badge.png";
import aes256Badge from "@/assets/badges/aes256-badge.png";

interface SecurityBadgesProps {
  variant?: "light" | "dark";
}

export const SecurityBadges = ({ variant = "light" }: SecurityBadgesProps) => {
  const isDark = variant === "dark";
  const labelClass = isDark ? "text-background/60" : "text-muted-foreground";
  
  return (
    <div className="flex flex-col items-center gap-4">
      <p className={`text-xs uppercase tracking-wider font-medium ${labelClass}`}>
        Security & Compliance
      </p>
      <div className="flex flex-wrap justify-center gap-6 md:gap-8 items-center">
        <Link 
          to="/data-security" 
          className="opacity-60 hover:opacity-100 transition-opacity duration-300 grayscale hover:grayscale-0"
          title="SOC 2 Type II Certified"
        >
          <img src={soc2Badge} alt="SOC 2 Type II Certified" className="h-16 w-auto" />
        </Link>
        <Link 
          to="/data-security" 
          className="opacity-60 hover:opacity-100 transition-opacity duration-300 grayscale hover:grayscale-0"
          title="GDPR Compliant"
        >
          <img src={gdprBadge} alt="GDPR Compliant" className="h-14 w-auto" />
        </Link>
        <Link 
          to="/data-security" 
          className="opacity-60 hover:opacity-100 transition-opacity duration-300 grayscale hover:grayscale-0"
          title="CCPA Compliant"
        >
          <img src={ccpaBadge} alt="CCPA Compliant" className="h-14 w-auto" />
        </Link>
        <Link 
          to="/data-security" 
          className="opacity-60 hover:opacity-100 transition-opacity duration-300 grayscale hover:grayscale-0"
          title="256-bit AES Encryption"
        >
          <img src={aes256Badge} alt="256-bit AES Encryption" className="h-14 w-auto" />
        </Link>
      </div>
    </div>
  );
};

export default SecurityBadges;
