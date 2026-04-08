import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { TypewriterText } from "@/components/ui/TypewriterText";

const TesterWelcome = () => {
  const navigate = useNavigate();
  const [testerName, setTesterName] = useState<string>("");
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    // Check if authenticated
    const isAuthenticated = localStorage.getItem("tester_authenticated");
    if (!isAuthenticated) {
      navigate("/tester-portal");
      return;
    }

    // Fetch tester name from access code description
    const fetchTesterName = async () => {
      const accessCodeId = localStorage.getItem("tester_access_code_id");
      if (accessCodeId) {
        const { data } = await supabase
          .from("tester_access_codes")
          .select("description")
          .eq("id", accessCodeId)
          .single();
        
        if (data?.description) {
          // Use description as tester name/identifier
          setTesterName(data.description);
        } else {
          setTesterName("Friend");
        }
      }
    };

    fetchTesterName();
  }, [navigate]);

  const handleNext = () => {
    navigate("/tester-portal/dashboard");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/20 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="bg-card border border-border rounded-2xl p-8 md:p-12 shadow-xl animate-fade-in">
          {/* Greeting with typewriter effect */}
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-6">
            <TypewriterText 
              text={`Hello ${testerName}! 👋`}
              speed={50}
              onComplete={() => setShowContent(true)}
            />
          </h1>

          {/* Letter content - fades in after typewriter */}
          <div 
            className={`space-y-5 text-foreground/90 leading-relaxed transition-opacity duration-700 ${
              showContent ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <p>
              Thank you so much for being one of the very first people to experience, explore, and help test the new <span className="font-semibold text-primary">EBW.ONE</span> platform.
            </p>

            <p>
              This platform was created as a direct result of the thoughtful input we've received from you and our incredible customers—married with a vision I've been carrying for more than 15 years, and truly a lifetime. I can't tell you how much your willingness to show up, explore, and share feedback means to me. Thank you for being such an important part of this journey.
            </p>

            <div className="bg-accent/30 rounded-lg p-4 border-l-4 border-primary">
              <p className="font-semibold text-foreground mb-2">
                Here's the game plan between now and Friday January 17, 5PM CST.
              </p>
              <p className="mb-3">
                If you would please find 15–60 minutes (or as long as you'd like!) between now and end of day Thursday, please explore the platform and share your feedback. I'll be actively updating the system based on what you share, and by Friday, I am hopeful we will be ready to expand to include a second group of testers—our customers and then going live next week.
              </p>
              <p className="mb-3">
                I am planning a next set of system updates January 20th, and then have a list of updates and roll outs. Please note the AI Agents are in training. Some of them are turned on. Others are not and there are a number not yet listed. There will be lots of bugs.
              </p>
              <p>
                You will see on the next page with the instructions that I am asking you to record your experience as you go (don't need your camera on unless you like—just your voice and a recording of you in the system—that will allow me to capture all the bugs you find and the experiences you have!).
              </p>
            </div>

            <p>
              <span className="font-semibold">A quick but important note:</span> EBW.ONE is intentionally designed to be a place where value creation becomes a natural magnet for wealth.
            </p>

            <p>
              As you interact with the platform, you'll see how users can earn through <span className="font-semibold text-primary">BANXX Credits</span> (you'll find more about this throughout the site). You will be earning as well as you interact and as testers. (You are getting early access essentially!) The earlier someone comes in, loves this, and eventually shares it, the more powerful the opportunity becomes.
            </p>

            <p className="bg-muted/50 rounded-lg p-4 border border-border">
              <span className="font-semibold">📌 Note:</span> You may notice invitation codes within the platform. These are intentionally blurred out until the site officially goes live and aligns with when we open access to the public. I will let you know when invitation codes are enabled, and the blur will be removed so invitations can be sent from then on (and the platform will "open"!). We have a thoughtful rollout strategy and want to ensure everyone has an equal opportunity to share as we introduce EBW.ONE to the world.
            </p>

            <p>
              Thank you again for your time, your belief, and your partnership in helping bring this vision to life.
            </p>

            <div className="pt-4 border-t border-border">
              <p className="text-lg font-semibold text-primary">
                Welcome to EBW.ONE.
              </p>
              <p className="text-foreground/80">
                I'm so grateful you're here.
              </p>
              <p className="mt-4 text-xl font-handwriting">
                — IV 💛
              </p>
            </div>
          </div>

          {/* Next button - appears after content */}
          <div 
            className={`mt-8 transition-opacity duration-500 delay-300 ${
              showContent ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <Button 
              onClick={handleNext}
              className="w-full h-12 text-lg"
              disabled={!showContent}
            >
              Begin Testing
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TesterWelcome;
