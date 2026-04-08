import { 
  Sparkles, 
  Target, 
  Users, 
  DollarSign, 
  Lightbulb, 
  TrendingUp,
  MessageCircle,
  Calendar,
  BookOpen,
  Zap,
  Send
} from "lucide-react";
import orangeBadge from "@/assets/orange-badge.png";

const SHOWCASE_ITEMS = [
  {
    icon: Sparkles,
    title: "Walk me through this",
    description: "Get clarity on your next move",
    color: "bg-orange-500",
  },
  {
    icon: DollarSign,
    title: "Plan my money",
    description: "Financial scenarios & runway",
    color: "bg-emerald-500",
  },
  {
    icon: Users,
    title: "Find me new customers",
    description: "Lead generation & outreach",
    color: "bg-blue-500",
  },
  {
    icon: Target,
    title: "Help me close deals",
    description: "Sales strategy & follow-ups",
    color: "bg-purple-500",
  },
  {
    icon: Lightbulb,
    title: "Build my pitch deck",
    description: "Investor-ready presentations",
    color: "bg-amber-500",
  },
  {
    icon: TrendingUp,
    title: "Help me make more money",
    description: "Revenue optimization",
    color: "bg-teal-500",
  },
  {
    icon: MessageCircle,
    title: "Coach me through this",
    description: "1:1 guidance & accountability",
    color: "bg-pink-500",
  },
  {
    icon: Calendar,
    title: "Manage my schedule",
    description: "Time blocking & priorities",
    color: "bg-indigo-500",
  },
  {
    icon: BookOpen,
    title: "Learn something new",
    description: "Skills & knowledge growth",
    color: "bg-cyan-500",
  },
  {
    icon: Zap,
    title: "Automate my workflow",
    description: "Save time on repetitive tasks",
    color: "bg-rose-500",
  },
];

export default function MobileShowcase() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      {/* iPhone Frame - Scaled down to fit above fold */}
      <div className="relative scale-[0.65] origin-center">
        {/* Phone outer frame */}
        <div 
          className="relative bg-[#1a1a1a] rounded-[55px] p-3 shadow-2xl"
          style={{ width: "375px" }}
        >
          {/* Dynamic Island */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-[120px] h-[35px] bg-black rounded-full z-20" />
          
          {/* Screen */}
          <div 
            className="relative bg-gradient-to-b from-[#FAF8F5] to-white rounded-[45px] overflow-hidden"
            style={{ height: "812px" }}
          >
            {/* Status Bar */}
            <div className="h-14 flex items-end justify-between px-8 pb-1">
              <span className="text-xs font-medium text-gray-800">9:41</span>
              <div className="flex items-center gap-1">
                <div className="flex gap-[2px]">
                  <div className="w-[3px] h-[10px] bg-gray-800 rounded-sm" />
                  <div className="w-[3px] h-[10px] bg-gray-800 rounded-sm" />
                  <div className="w-[3px] h-[10px] bg-gray-600 rounded-sm" />
                  <div className="w-[3px] h-[10px] bg-gray-400 rounded-sm" />
                </div>
                <span className="text-xs font-medium text-gray-800 ml-1">100%</span>
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="h-[calc(100%-56px)] overflow-y-auto px-5 pb-8">
              {/* ONE Badge */}
              <div className="flex justify-center pt-4 pb-3">
                <img 
                  src={orangeBadge} 
                  alt="EBW.ONE Badge" 
                  className="w-96 h-96 object-contain drop-shadow-lg"
                />
              </div>

              {/* Welcome Message */}
              <div className="text-center mb-4">
                <h1 className="text-xl font-bold text-gray-900 mb-1">
                  Welcome Friend!
                </h1>
                <p className="text-gray-600 text-sm">
                  What would you like to achieve today?
                </p>
              </div>

              {/* Chat Input Box */}
              <div className="mb-5">
                <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-full px-4 py-3 shadow-sm">
                  <MessageCircle className="w-5 h-5 text-gray-400" />
                  <input 
                    type="text"
                    placeholder="Type your message..."
                    className="flex-1 bg-transparent text-sm text-gray-700 placeholder:text-gray-400 outline-none"
                    readOnly
                  />
                  <button className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                    <Send className="w-4 h-4 text-white" />
                  </button>
                </div>
              </div>

              {/* Action Cards Grid */}
              <div className="space-y-2.5">
                {SHOWCASE_ITEMS.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 bg-white rounded-xl shadow-sm border border-gray-100"
                  >
                    <div className={`w-10 h-10 ${item.color} rounded-lg flex items-center justify-center flex-shrink-0`}>
                      <item.icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 text-xs">
                        {item.title}
                      </h3>
                      <p className="text-gray-500 text-[10px] mt-0.5">
                        {item.description}
                      </p>
                    </div>
                    <div className="w-1.5 h-1.5 rounded-full bg-gray-300" />
                  </div>
                ))}
              </div>

              {/* Bottom Padding for scroll */}
              <div className="h-6" />
            </div>

            {/* Home Indicator */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 bg-gray-800 rounded-full" />
          </div>
        </div>

        {/* Side Buttons */}
        <div className="absolute left-[-2px] top-32 w-[3px] h-8 bg-[#2a2a2a] rounded-l-sm" />
        <div className="absolute left-[-2px] top-44 w-[3px] h-14 bg-[#2a2a2a] rounded-l-sm" />
        <div className="absolute left-[-2px] top-60 w-[3px] h-14 bg-[#2a2a2a] rounded-l-sm" />
        <div className="absolute right-[-2px] top-40 w-[3px] h-20 bg-[#2a2a2a] rounded-r-sm" />
      </div>
    </div>
  );
}
