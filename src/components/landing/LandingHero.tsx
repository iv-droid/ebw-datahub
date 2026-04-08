import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import { useState, useEffect } from "react";
import orangeBadge from "@/assets/badges/orange.png";

const rotatingWords = [
  "like-minded community",
  "know-how",
  "mentors",
  "world-class investors",
  "deal-flow",
  "solutions",
  "connections",
  "conversations",
  "experiences",
  "money",
  "impact",
  "legacy"
];

const LandingHero = () => {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentWordIndex((prev) => (prev + 1) % rotatingWords.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden pt-16 bg-background">

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left side - Text content */}
          <div className="space-y-8 animate-fade-up">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 backdrop-blur-sm">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-foreground">
                Created by the #1 Global Super Connector
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground">
              Access to the{" "}
              <span className="text-gradient-gold italic block">Extraordinary</span>
            </h1>

            {/* Subheadline */}
            <p className="text-lg md:text-xl text-muted-foreground max-w-xl leading-relaxed">
              The all-in-one, always-on, dedicated Dream Team of agents with infrastructure to meet you where you are and help you go as far as you want to go with personalized access to opportunity including:{" "}
              <span className="block mt-2">
                <span className="text-primary font-semibold transition-all duration-500">
                  {rotatingWords[currentWordIndex]}
                </span>
              </span>
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link to="/assessment/lite">
                <Button size="lg" className="gap-2 text-base px-8 py-6 w-full sm:w-auto">
                  Start by Getting Your ONE Signal Free
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Button
                size="lg"
                variant="outline"
                className="text-base px-8 py-6 border-feature-teal text-feature-teal hover:bg-feature-teal/10"
                onClick={() => {
                  const element = document.querySelector("#how-it-works");
                  element?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                Learn How It Works
              </Button>
            </div>

            {/* Social Proof */}
            <div className="pt-4">
              <p className="text-sm text-muted-foreground mb-4">
                Trusted by innovators worldwide
              </p>
              <div className="flex flex-wrap gap-8 md:gap-12">
                <div>
                  <div className="text-2xl md:text-3xl font-bold text-foreground">13K+</div>
                  <div className="text-sm text-muted-foreground">Innovators</div>
                </div>
                <div>
                  <div className="text-2xl md:text-3xl font-bold text-foreground">7</div>
                  <div className="text-sm text-muted-foreground">ABRIDGE Steps</div>
                </div>
                <div>
                  <div className="text-2xl md:text-3xl font-bold text-foreground">∞</div>
                  <div className="text-sm text-muted-foreground">Possibilities</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right side - Badge with ripple */}
          <div className="hidden lg:flex items-center justify-center">
            <div className="relative">
              {/* Ripple rings */}
              <span className="absolute inset-0 w-64 h-64 rounded-full border-2 border-primary/30 animate-ping" style={{ animationDuration: "3s" }} />
              <span className="absolute inset-0 w-64 h-64 rounded-full border border-primary/20 animate-ping" style={{ animationDuration: "3s", animationDelay: "0.5s" }} />
              <span className="absolute inset-0 w-64 h-64 rounded-full border border-primary/10 animate-ping" style={{ animationDuration: "3s", animationDelay: "1s" }} />
              
              {/* Center badge */}
              <div className="relative w-64 h-64 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 backdrop-blur-sm border border-primary/30 flex items-center justify-center">
                <img src={orangeBadge} alt="ONE Badge" className="w-32 h-32" />
              </div>
              
              {/* Tagline */}
              <p className="absolute -bottom-12 left-1/2 -translate-x-1/2 text-sm text-foreground font-medium whitespace-nowrap">
                No One is YOU and That is Your Power
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LandingHero;
