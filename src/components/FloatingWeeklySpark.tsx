import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Sparkles, X } from "lucide-react";

const FloatingWeeklySpark = () => {
  const location = useLocation();
  const [dismissed, setDismissed] = useState(false);

  // Hide on weekly-spark page, dashboard, and wallet
  const hiddenPaths = ["/weekly-spark", "/dashboard", "/wallet", "/admin"];
  const shouldHide = hiddenPaths.some(path => location.pathname.startsWith(path));

  if (dismissed || shouldHide) {
    return null;
  }

  return (
    <div className="fixed top-28 right-4 z-40 animate-bounce">
      <div className="relative">
        <button
          onClick={() => setDismissed(true)}
          className="absolute -top-2 -right-2 w-5 h-5 bg-white rounded-full shadow-md flex items-center justify-center hover:bg-gray-100 transition-colors z-10"
          aria-label="Dismiss"
        >
          <X className="w-3 h-3 text-gray-500" />
        </button>
        <Link
          to="/weekly-spark"
          className="flex items-center gap-2 bg-gradient-to-r from-pink-500 via-purple-500 via-blue-500 to-teal-500 text-white px-4 py-2.5 rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-105 group"
        >
          <Sparkles className="w-4 h-4 text-yellow-300 group-hover:animate-pulse drop-shadow-[0_0_3px_rgba(253,224,71,0.8)]" />
          <span className="font-medium text-sm whitespace-nowrap">
            Get your Weekly Spark! Sign up here
          </span>
        </Link>
      </div>
    </div>
  );
};

export default FloatingWeeklySpark;
