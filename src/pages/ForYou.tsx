import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ArrowRight, ChevronDown } from "lucide-react";
import LandingHeader from "@/components/landing/LandingHeader";
import Footer from "@/components/Footer";

const ForYou = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />
      <LandingHeader />
      <main>
        {/* Hero Section */}
        <section className="pt-20 md:pt-28 pb-16 md:pb-24 px-6 md:px-12 lg:px-24">
          <div className="max-w-4xl">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-tight">
              The world needs your brilliance.
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              Be the <span className="text-primary font-semibold">ONE</span> to say yes (to yourself & others) while the rest of the world so easily says no.
            </p>
            <p className="mt-4 text-lg text-muted-foreground">
              You bring your vision, commitment & grit. We bring you clarity, infrastructure, support & access.
            </p>
          </div>
        </section>

        {/* Orange Banner */}
        <section className="bg-primary py-10 md:py-14 px-6 md:px-12">
          <div className="container mx-auto max-w-5xl text-center">
            <p className="text-white text-lg md:text-xl lg:text-2xl leading-relaxed font-medium">
              We built what has never existed before. An all-in, always-on place we invite those of you seeking your chance to{" "}
              <span className="font-bold">"Make the Impossible Possible"</span> so that together, we can build the final frontier of the global economy.
            </p>
          </div>
        </section>

        {/* Who We Are Section */}
        <section id="who-we-are" className="py-20 px-4 md:px-8 bg-muted/20">
          <div className="max-w-4xl mx-auto">
            <h2 className="font-playfair text-3xl md:text-4xl text-gradient-gold text-center mb-4">
              Who We Are
            </h2>
            <p className="text-center text-muted-foreground mb-12">Click to explore each topic</p>

            <Accordion type="single" collapsible className="space-y-4">
              <AccordionItem value="community" className="bg-card rounded-2xl border border-border px-6">
                <AccordionTrigger className="text-lg font-semibold text-foreground hover:no-underline py-6">
                  A Community & Ecosystem Open to All
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-6">
                  We are a community and new financial ecosystem inspired by women, focused on women, and open to all. We believe meaningful, lasting impact happens through collaboration—and we are excited to work alongside both women and men who share our commitment to growth, opportunity, and shared prosperity.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="problem-we-solve" className="bg-card rounded-2xl border border-border px-6">
                <AccordionTrigger className="text-lg font-semibold text-foreground hover:no-underline py-6">
                  The Problem We Solve
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-6 space-y-6">
                  <p className="text-xl font-bold text-primary">
                    Personalized Access to Opportunity at Scale.
                  </p>
                  
                  <p>
                    We know you are trying to do business with us too—as when we do, working together we ALL make more money and grow a better global economy.
                  </p>

                  <div className="space-y-3">
                    <p>
                      There are <span className="font-bold text-foreground">13,000 decision makers</span> controlling <span className="font-bold text-foreground">$53 trillion in GDP</span> (who do business in the #iykyk way).
                    </p>
                    <p>
                      There are over <span className="font-bold text-foreground">175 million women entrepreneurs</span> seeking access (who also do business in a #iykyk or #iykyDk way).
                    </p>
                  </div>

                  <p className="text-lg font-bold text-foreground">
                    That's a ratio of 1 to 13,461.
                  </p>

                  <p className="text-xl font-bold text-primary">
                    The Real Access Problem is Data, Trust and Fluency.
                  </p>

                  <p className="text-lg font-bold text-foreground">
                    We are fixing that.
                  </p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="how-it-works" className="bg-card rounded-2xl border border-border px-6">
                <AccordionTrigger className="text-lg font-semibold text-foreground hover:no-underline py-6">
                  How It Works: 3 Simple Steps
                </AccordionTrigger>
                <AccordionContent className="pb-6">
                  <div className="grid md:grid-cols-3 gap-8 pt-4">
                    <div className="text-center space-y-3">
                      <div className="w-14 h-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold mx-auto">
                        1
                      </div>
                      <h4 className="font-semibold text-foreground">Answer a Few Quick Questions</h4>
                      <p className="text-sm text-muted-foreground">
                        Tell us about where you are in your journey. It's free, private, and takes under 10 minutes.
                      </p>
                    </div>
                    <div className="text-center space-y-3">
                      <div className="w-14 h-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold mx-auto">
                        2
                      </div>
                      <h4 className="font-semibold text-foreground">WOW! Your IV is plugged in with Your Personalized Badge, Dashboard & Website</h4>
                      <p className="text-sm text-muted-foreground">
                        Instantly receive your ONE Signal Badge, a live personal profile site, and earn 75 BANXX credits already loaded into your wallet.
                      </p>
                    </div>
                    <div className="text-center space-y-3">
                      <div className="w-14 h-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold mx-auto">
                        3
                      </div>
                      <h4 className="font-semibold text-foreground">Start Growing</h4>
                      <p className="text-sm text-muted-foreground">
                        Access the community, connect with experts, attend events, and use tools to build, grow, and earn. Upgrade anytime for deeper support.
                      </p>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="get-started" className="bg-card rounded-2xl border border-border px-6">
                <AccordionTrigger className="text-lg font-semibold text-foreground hover:no-underline py-6">
                  Get Started by Creating and Activating your ONE Signal
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-6 space-y-6">
                  <p>
                    The ONE Signal is the point of singularity—a customized "light switch" if you will—that allows you to become visible when you activate in the ONE Network: A trusted global community where value creation is a natural magnet for wealth. The ONE Signal (aka your ONE Badge) is your "ticket" to get into the world of ONE. It is free to start, you earn credits the more active you are and you can upgrade at any time and pay for exactly what you need.
                  </p>
                  
                  <p>
                    The ONE Signal is more than an identifier—it's your key to a new global financial ecosystem. When activated, it connects you to verified opportunities, aligned capital, and a community building the future together. <Link to="/assessment/lite" className="text-primary underline hover:text-primary/80">Create your ONE Signal.</Link>
                  </p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="helping-grow" className="bg-card rounded-2xl border border-border px-6">
                <AccordionTrigger className="text-lg font-semibold text-foreground hover:no-underline py-6">
                  Helping You Grow & Achieve What You Deserve
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-6">
                  We exist to help you grow revenue, profit, market share, and impact—for generations to come achieving what you dream, desire, and deserve in life—built on relationships that create authentic connections & value and that are a natural magnet for wealth.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="seen-heard" className="bg-card rounded-2xl border border-border px-6">
                <AccordionTrigger className="text-lg font-semibold text-foreground hover:no-underline py-6">
                  A Place Where You Are Seen, Heard & Valued
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-6">
                  The ONE Network is a place where you can come—regardless of money, background, education, mentors, or geography—and grow. A place where you are seen, heard, celebrated, sought out, and valued. From women creating and inheriting trillions, to women in parts of the world where they aren't even allowed to hold a bank account.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="banxx" className="bg-card rounded-2xl border border-border px-6">
                <AccordionTrigger className="text-lg font-semibold text-foreground hover:no-underline py-6">
                  BANXX: A Currency Based on Value Creation
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-6">
                  Inside The ONE Network, we use cash and traditional currency as well as leveraging BANXX—a new contribution-based currency that rewards value creation, not just money changing hands. BANXX allows you to earn, access, and unlock opportunity through participation, knowledge-sharing, collaboration, and leadership. When you get your ONE Signal, you immediately start earning credits in your BANXX account that can be redeemed in the ONE Network and places that accept BANXX.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="connect" className="bg-card rounded-2xl border border-border px-6">
                <AccordionTrigger className="text-lg font-semibold text-foreground hover:no-underline py-6">
                  Connect & Do Business Together
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-6">
                  Connect, activate, and do business with impact-focused, wealth-building women leaders, entrepreneurs and innovators with the Fortune 2000, investors, policy makers and philanthropists seeking to do business together.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="more-about-signal" className="bg-card rounded-2xl border border-border px-6">
                <AccordionTrigger className="text-lg font-semibold text-foreground hover:no-underline py-6">
                  More About the ONE Signal & Badge
                </AccordionTrigger>
                <AccordionContent className="pb-6">
                  <Accordion type="single" collapsible className="space-y-3">
                    <AccordionItem value="sub-one-signal" className="bg-muted/30 rounded-xl border border-border px-4">
                      <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline py-4 hover:text-primary">
                        What is the ONE Signal & Badge™
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground pb-4 space-y-4">
                        <p>
                          <strong>For those who grew up with superheroes think about The ONE Signal & Badge as like your "Bat Signal".</strong> (Yes- sometimes we proudly wear capes too!) When your Signal is turned "on" it magnetizes personalized opportunities to you- AND, you can leverage it to get the help you need. Immediately. Not in an hour, not in a day. Not in a week. Real time- with our always on team of Experts right here in the EBW.ONE Network.
                        </p>
                        <p>
                          <strong>So what does all this really mean?</strong> <strong>Get in. Turn On. Grow. That's it.</strong> Go as far and as big as you choose to go- and do it with confidence knowing EBW's Got. Your. Back. No more chasing. No more confusion. Just clarity, clear pathways and a demystified ecosystem and community to thrive wherever you are in the world. Let your ONE Signal deliver transparency, know-how and trust in your connections, conversations, collaborations and contracts. So Go On!- Let's Make Your Impossible, Possible!
                        </p>
                        <p>
                          EBW is your all-in-one All Access VIP pass to a place & a community where value creation is a natural magnet for wealth & a new financial ecosystem is booming. Where the luxury of wealth meets the ambition of women with the spirit of ONE.
                        </p>
                      </AccordionContent>
                    </AccordionItem>

                    <AccordionItem value="sub-decoding" className="bg-muted/30 rounded-xl border border-border px-4">
                      <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline py-4 hover:text-primary">
                        Decoding Your ONE Signal/ ONE Badge
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground pb-4 space-y-6">
                        <div className="bg-primary/5 border border-primary/20 rounded-lg p-5">
                          <p className="leading-relaxed">
                            Your Signal is also your Badge—the Badge that shows who you are, where you are from, and where you are headed. It is a visual signal that immediately creates alignment with those seeking the same type of growth and opportunity that you are. Your ONE Signal (aka your ONE Badge) comprises thousands of pieces of qualitative and quantitative data so that we can meet you exactly where you are and help you get to where you want to go. Earning your full color badge is the result of completing the Full Assessment and receiving your customized, personalized ONE Blueprint—a 40+ page strategy and gameplay for success.
                          </p>
                        </div>

                        <div className="space-y-4">
                          <h4 className="font-semibold text-foreground text-lg">Badge Codes</h4>
                          <div className="space-y-3 bg-muted/30 rounded-lg p-4">
                            <div className="flex gap-4">
                              <span className="font-semibold text-foreground min-w-[80px]">Official:</span>
                              <span>LITE assessment completed</span>
                            </div>
                            <div className="flex gap-4">
                              <span className="font-semibold text-foreground min-w-[80px]">Certified:</span>
                              <span>Completed full assessment / ONE Blueprint</span>
                            </div>
                            <div className="flex gap-4">
                              <span className="font-semibold text-foreground min-w-[80px]">Verified:</span>
                              <span>Submitted and verified financials</span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <h4 className="font-semibold text-foreground text-lg">Color & Belt Variations</h4>
                          <div className="space-y-4">
                            <div className="bg-muted/30 rounded-lg p-4">
                              <h5 className="font-semibold text-foreground mb-2">ONE Color (Solid Badge)</h5>
                              <p>This signals that you are a 1st time entrepreneur. It is possible you have started companies before but not highlighting them.</p>
                            </div>
                            
                            <div className="bg-muted/30 rounded-lg p-4">
                              <h5 className="font-semibold text-foreground mb-2">Belt Variations (Striped Badge)</h5>
                              <p>A colored belt across your badge indicates you're a repeat entrepreneur. The highest level of achievement you have had is the background color and your current venture is the belt color.</p>
                            </div>
                            
                            <div className="bg-muted/30 rounded-lg p-4">
                              <h5 className="font-semibold text-foreground mb-2">Black Belt</h5>
                              <p>When you see a black belt, this means former corporate executive ($10M+ P&L) now building a first venture.</p>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 pt-4">
                          <div className="text-center">
                            <img src="https://hub.ebw.one/badges/white.png" alt="White Badge" className="w-16 h-16 mx-auto mb-2" />
                            <p className="font-semibold text-sm">White</p>
                            <p className="text-xs text-muted-foreground">Level 1</p>
                          </div>
                          <div className="text-center">
                            <img src="https://hub.ebw.one/badges/orange.png" alt="Orange Badge" className="w-16 h-16 mx-auto mb-2" />
                            <p className="font-semibold text-sm">Orange</p>
                            <p className="text-xs text-muted-foreground">Level 2</p>
                          </div>
                          <div className="text-center">
                            <img src="https://hub.ebw.one/badges/yellow.png" alt="Yellow Badge" className="w-16 h-16 mx-auto mb-2" />
                            <p className="font-semibold text-sm">Yellow</p>
                            <p className="text-xs text-muted-foreground">Level 3</p>
                          </div>
                          <div className="text-center">
                            <img src="https://hub.ebw.one/badges/green.png" alt="Green Badge" className="w-16 h-16 mx-auto mb-2" />
                            <p className="font-semibold text-sm">Green</p>
                            <p className="text-xs text-muted-foreground">Level 4</p>
                          </div>
                          <div className="text-center">
                            <img src="https://hub.ebw.one/badges/teal.png" alt="Blue Badge" className="w-16 h-16 mx-auto mb-2" />
                            <p className="font-semibold text-sm">Blue</p>
                            <p className="text-xs text-muted-foreground">Level 5</p>
                          </div>
                          <div className="text-center">
                            <img src="https://hub.ebw.one/badges/purple.png" alt="Purple Badge" className="w-16 h-16 mx-auto mb-2" />
                            <p className="font-semibold text-sm">Purple</p>
                            <p className="text-xs text-muted-foreground">Level 6</p>
                          </div>
                          <div className="text-center">
                            <img src="https://hub.ebw.one/badges/black.png" alt="Black Badge" className="w-16 h-16 mx-auto mb-2" />
                            <p className="font-semibold text-sm">Black</p>
                            <p className="text-xs text-muted-foreground">Level 7</p>
                          </div>
                        </div>

                        <div className="bg-muted/50 border border-border rounded-lg p-4 mt-2">
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            The 7 Levels are the 7-Step ABRIDGE to Making the Impossible Possible learning system that make up The ONE University. The ONE University is a proven 7-step pathway to start, grow, scale (and exit as you choose) successful ventures. <span className="italic">(Members can find it on your dashboard in Create)</span>
                          </p>
                        </div>
                      </AccordionContent>
                    </AccordionItem>

                    <AccordionItem value="sub-why-signal" className="bg-muted/30 rounded-xl border border-border px-4">
                      <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline py-4 hover:text-primary">
                        Why You Need a ONE Signal
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground pb-4 space-y-6">
                        <Accordion type="single" collapsible className="space-y-3">
                          <AccordionItem value="origin" className="bg-background rounded-xl border border-border px-4">
                            <AccordionTrigger className="text-sm font-semibold text-foreground hover:no-underline py-3 hover:text-primary">
                              The Origin Story & Our Promise
                            </AccordionTrigger>
                            <AccordionContent className="text-muted-foreground pb-3 leading-relaxed text-sm">
                              The ONE Network was created as both a calling and a promise our Founder Ingrid Vanderveldt (affectionately known as IV and/or Big Red) made to the mentors who backed her early on—self-made leaders who started small, some with nothing at all, and who became world-renowned leaders through hard work, relationships, and value creation rooted in integrity.
                              <br /><br />
                              Knowing how rare access to the right networks and opportunities truly is—especially for women—their only request of IV was simple: "Give what you've learned back to as many people as you can." That promise is what led to EBW and The ONE Network you see today. (<Link to="/about-us" className="text-primary hover:underline">Read more about her story.</Link>)
                            </AccordionContent>
                          </AccordionItem>

                          <AccordionItem value="activation" className="bg-background rounded-xl border border-border px-4">
                            <AccordionTrigger className="text-sm font-semibold text-foreground hover:no-underline py-3 hover:text-primary">
                              Getting Started & Activation
                            </AccordionTrigger>
                            <AccordionContent className="text-muted-foreground pb-3 leading-relaxed text-sm">
                              Creating your ONE Signal (also known as your ONE Badge) is free and begins by telling us a bit about yourself—a process that takes less than five minutes (<Link to="/assessment" className="text-primary hover:underline">start here</Link>). Once completed, your ONE Signal is created, but it must be activated.
                              <br /><br />
                              Activation happens through an invitation, which you may receive from an EBW Ambassador or the ONE Founders team. If you haven't received one, you can easily request it. This invitation-based approach ensures every member enters with at least one meaningful connection from day one.
                            </AccordionContent>
                          </AccordionItem>

                          <AccordionItem value="dashboard" className="bg-background rounded-xl border border-border px-4">
                            <AccordionTrigger className="text-sm font-semibold text-foreground hover:no-underline py-3 hover:text-primary">
                              Create Inside Your Personalized ONELOVE Dashboard
                            </AccordionTrigger>
                            <AccordionContent className="text-muted-foreground pb-3 leading-relaxed text-sm">
                              That turns on once you activate your ONE Signal. The command center where you will find the freedom to explore the ecosystem—joining groups, creating your own, and charting your own path.
                              <br /><br />
                              Your journey is supported by Mentor IV, your 24/7 personalized mentor and guide. Think of it as having your own personal executive assistant keeping things organized and prioritized to support your growth every day.
                            </AccordionContent>
                          </AccordionItem>

                          <AccordionItem value="earning-banxx" className="bg-background rounded-xl border border-border px-4">
                            <AccordionTrigger className="text-sm font-semibold text-foreground hover:no-underline py-3 hover:text-primary">
                              Earning BANXX Credits
                            </AccordionTrigger>
                            <AccordionContent className="text-muted-foreground pb-3 leading-relaxed text-sm">
                              As a ONE Badge holder, you begin earning BANXX credits from day one. Meaningful actions—participation, contribution, and inviting others—are how credits are earned.
                              <br /><br />
                              These credits can be applied toward purchases, masterclasses, one-on-one mentorship calls, in-person events, membership upgrades, and more.
                            </AccordionContent>
                          </AccordionItem>

                          <AccordionItem value="values" className="bg-background rounded-xl border border-border px-4">
                            <AccordionTrigger className="text-sm font-semibold text-foreground hover:no-underline py-3 hover:text-primary">
                              Our Values & Guidelines
                            </AccordionTrigger>
                            <AccordionContent className="text-muted-foreground pb-3 leading-relaxed text-sm">
                              The ONE Network operates on transparency, integrity, authenticity, and mutual appreciation. While we actively encourage wealth creation, we are intentionally not extractive and never money-first. We believe that value creation is a natural magnet for wealth.
                              <br /><br />
                              Please note: The ONE Network operates under clear community guidelines. Failure to uphold these standards may result in removal from the network.
                              <br /><br />
                              Everything is backed by the <Link to="/promise" className="text-primary hover:underline">EBWONE Promise</Link>.
                            </AccordionContent>
                          </AccordionItem>

                          <AccordionItem value="about-ebwone" className="bg-background rounded-xl border border-border px-4">
                            <AccordionTrigger className="text-sm font-semibold text-foreground hover:no-underline py-3 hover:text-primary">
                              About EBWONE
                            </AccordionTrigger>
                            <AccordionContent className="text-muted-foreground pb-3 leading-relaxed text-sm">
                              Open to all, EBWONE is the team behind Empowering a Billion Women (EBW). We are led by The #1 ranked global superconnector (Fast Company) and ranked one of Oprah's Top 100 Global Leaders.
                              <br /><br />
                              <Link to="/about-us" className="text-primary hover:underline">Learn more about us →</Link>
                            </AccordionContent>
                          </AccordionItem>
                        </Accordion>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="about-us" className="bg-card rounded-2xl border border-border px-6">
                <AccordionTrigger className="text-lg font-semibold text-foreground hover:no-underline py-6">
                  About Us
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-6">
                  Open to all, EBWONE is a federated enterprise building the final frontier of the global economy—where independent entrepreneurs, enterprises, and institutions scale together. EBWONE operates within EBW Networks and is led by the team behind Empowering a Billion Women (EBW) and our Founder & CEO Ingrid Vanderveldt (IV)—The #1 ranked global superconnector (Fast Company) and ranked one of Oprah's Top 100 Global Leaders. She is a 7-time $1M+ venture builder (with 2 ventures over $100M), and globally recognized expert, speaker and leader in diplomacy efforts on innovation, technology, economic development, women and the future of the global economy. Together she works alongside and builds with our world-class experienced and proven team as well as with the support and guidance from our accountants, bankers, lawyers, advisors and investors. Our team hails from entrepreneurship/innovation, Fortune 2000, investments, government and philanthropy committed to impact at scale. We exist to make the impossible possible—using proven systems, technology, and collaboration to expand opportunity, wealth, and legacy for ONE person at a time—creating a new financial ecosystem at size and scale the world has never seen—accessible to all.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </section>

        {/* The Problem We Solve Section */}
        <section className="py-20 px-4 md:px-8">
          <div className="max-w-5xl mx-auto">
            <div className="space-y-6 mb-16">
              <h2 className="font-playfair text-3xl md:text-4xl text-gradient-gold text-center">
                The Problem We Solve:
              </h2>
              <p className="text-xl md:text-2xl font-bold text-foreground text-center">
                Personalized Access to Opportunity at Scale.
              </p>
              
              <p className="text-lg text-muted-foreground max-w-4xl mx-auto">
                We know you are trying to do business with us too as when we do— working together we ALL make more money and grow a better global economy.
              </p>
              
              <div className="space-y-4 max-w-4xl mx-auto">
                <p className="text-lg text-muted-foreground">
                  There are <strong className="text-foreground">13,000 decision makers</strong> controlling $53 trillion in GDP (who do business in the #iykyk way).
                </p>
                <p className="text-lg text-muted-foreground">
                  There are over <strong className="text-foreground">175 million women entrepreneurs</strong> seeking access (who also do business in a #iykyk or #iykyDk way).
                </p>
                <p className="text-xl md:text-2xl font-bold text-foreground">
                  That's a ratio of 1 to 13,461. The <em>Real</em> Access Problem is Data, Trust and Fluency.
                </p>
                <p className="text-xl font-semibold text-primary">
                  We are fixing that.
                </p>
              </div>
              
              <p className="text-lg text-muted-foreground pt-4">
                Select your path below to learn more.
              </p>
            </div>

            {/* Path Cards */}
            <div className="grid md:grid-cols-2 gap-6">
              <Link
                to="/creators"
                className="group bg-card rounded-2xl p-8 border border-border hover:border-primary/30 hover:shadow-lg transition-all"
              >
                <h3 className="font-montserrat text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                  Creators, Entrepreneurs, Intrapreneurs, Visionaries & Innovators
                </h3>
                <p className="text-muted-foreground mb-4">
                  Build, grow, and scale your vision with access to mentorship, community, and a new financial ecosystem designed for you.
                </p>
                <span className="text-primary font-semibold inline-flex items-center gap-1">
                  Learn More <ArrowRight className="w-4 h-4" />
                </span>
              </Link>

              <Link
                to="/investors"
                className="group bg-card rounded-2xl p-8 border border-border hover:border-primary/30 hover:shadow-lg transition-all"
              >
                <h3 className="font-montserrat text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                  Investors
                </h3>
                <p className="text-muted-foreground mb-4">
                  Access data-driven, women-led opportunities with proven upside and scalable impact.
                </p>
                <span className="text-primary font-semibold inline-flex items-center gap-1">
                  Learn More <ArrowRight className="w-4 h-4" />
                </span>
              </Link>

              <Link
                to="/fortune-2000"
                className="group bg-card rounded-2xl p-8 border border-border hover:border-primary/30 hover:shadow-lg transition-all"
              >
                <h3 className="font-montserrat text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                  Fortune 2000 Companies
                </h3>
                <p className="text-muted-foreground mb-4">
                  Partner with high-performing women-led businesses to drive innovation and growth.
                </p>
                <span className="text-primary font-semibold inline-flex items-center gap-1">
                  Learn More <ArrowRight className="w-4 h-4" />
                </span>
              </Link>

              <Link
                to="/governments"
                className="group bg-card rounded-2xl p-8 border border-border hover:border-primary/30 hover:shadow-lg transition-all"
              >
                <h3 className="font-montserrat text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                  Governments
                </h3>
                <p className="text-muted-foreground mb-4">
                  Build economic resilience through inclusive policies and women-led enterprise development.
                </p>
                <span className="text-primary font-semibold inline-flex items-center gap-1">
                  Learn More <ArrowRight className="w-4 h-4" />
                </span>
              </Link>

              <Link
                to="/philanthropists"
                className="group bg-card rounded-2xl p-8 border border-border hover:border-primary/30 hover:shadow-lg transition-all"
              >
                <h3 className="font-montserrat text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                  Philanthropists & Donors
                </h3>
                <p className="text-muted-foreground mb-4">
                  Maximize your impact by supporting scalable, sustainable women-led initiatives.
                </p>
                <span className="text-primary font-semibold inline-flex items-center gap-1">
                  Learn More <ArrowRight className="w-4 h-4" />
                </span>
              </Link>

              <Link
                to="/community-builders"
                className="group bg-card rounded-2xl p-8 border border-border hover:border-primary/30 hover:shadow-lg transition-all"
              >
                <h3 className="font-montserrat text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                  Community Builders
                </h3>
                <p className="text-muted-foreground mb-4">
                  Strengthen your community through collaborative networks and shared resources.
                </p>
                <span className="text-primary font-semibold inline-flex items-center gap-1">
                  Learn More <ArrowRight className="w-4 h-4" />
                </span>
              </Link>

              <Link
                to="/networks"
                className="group bg-card rounded-2xl p-8 border border-border hover:border-primary/30 hover:shadow-lg transition-all md:col-span-2 lg:col-span-1"
              >
                <h3 className="font-montserrat text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                  Networks
                </h3>
                <p className="text-muted-foreground mb-4">
                  Expand your reach and influence through strategic partnerships and alliances.
                </p>
                <span className="text-primary font-semibold inline-flex items-center gap-1">
                  Learn More <ArrowRight className="w-4 h-4" />
                </span>
              </Link>
            </div>
          </div>
        </section>

        {/* Inspiring Quotes Section */}
        <section className="py-20 px-4 md:px-8 bg-muted/20">
          <div className="max-w-6xl mx-auto">
            <h2 className="font-montserrat text-2xl md:text-3xl font-bold text-foreground text-center mb-12">
              18 Quotes on Value Creation, Community Building and Wealth
            </h2>

            {/* Quote Grid */}
            <div className="space-y-6">
              {/* Row 1 - Featured Quotes */}
              <div className="grid md:grid-cols-3 gap-6">
                {/* Warren Buffett - Dark Card */}
                <div className="bg-foreground text-background rounded-2xl p-8 flex flex-col justify-between min-h-[280px]">
                  <blockquote className="font-montserrat text-2xl md:text-3xl font-bold leading-tight">
                    "Women are key to prosperity."
                  </blockquote>
                  <cite className="text-primary not-italic font-medium text-sm">— Warren Buffett</cite>
                </div>

                {/* Melinda Gates - Pink Card */}
                <div className="bg-pink-100 rounded-2xl p-8 flex flex-col justify-between min-h-[280px]">
                  <span className="text-5xl text-pink-400 leading-none font-playfair">"</span>
                  <blockquote className="font-playfair text-xl leading-snug text-foreground">
                    When we invest in women, we invest in a powerful source of global development.
                  </blockquote>
                  <cite className="text-muted-foreground not-italic text-sm">— Melinda Gates</cite>
                </div>

                {/* Ayn Rand - Light Gradient Card */}
                <div className="bg-gradient-to-br from-pink-50 to-orange-50 rounded-2xl p-8 flex flex-col justify-between min-h-[280px]">
                  <blockquote className="font-montserrat text-xl text-foreground leading-snug">
                    "Money is only a tool. It will take you wherever you wish, but it will not replace you as the driver."
                  </blockquote>
                  <cite className="text-muted-foreground not-italic text-sm">— Ayn Rand</cite>
                </div>
              </div>

              {/* Row 2 - Ingrid Vanderveldt Featured */}
              <div className="grid md:grid-cols-3 gap-6">
                {/* Ingrid Vanderveldt - Featured Orange Card */}
                <div className="bg-primary text-primary-foreground rounded-2xl p-8 flex flex-col justify-between min-h-[280px]">
                  <blockquote className="font-montserrat text-2xl font-bold leading-tight">
                    "The ONE Network is where value creation is a natural magnet for wealth."
                  </blockquote>
                  <cite className="text-primary-foreground/80 not-italic font-medium text-sm">— Ingrid Vanderveldt</cite>
                </div>

                {/* Peter Drucker - Dark Card */}
                <div className="bg-foreground text-background rounded-2xl p-8 flex flex-col justify-between min-h-[280px]">
                  <blockquote className="font-montserrat text-xl font-bold leading-snug">
                    "Value creation is the only legitimate source of wealth."
                  </blockquote>
                  <cite className="text-primary not-italic font-medium text-sm">— Peter Drucker</cite>
                </div>

                {/* Naval Ravikant - White Card */}
                <div className="bg-card border border-border rounded-2xl p-8 flex flex-col justify-between min-h-[280px]">
                  <blockquote className="font-montserrat text-xl text-foreground leading-snug">
                    "Money is a by-product of value creation."
                  </blockquote>
                  <cite className="text-muted-foreground not-italic text-sm">— Naval Ravikant</cite>
                </div>
              </div>

              {/* Row 3 */}
              <div className="grid md:grid-cols-3 gap-6">
                {/* Anonymous - Gradient Card */}
                <div className="bg-gradient-to-br from-pink-50 to-orange-50 rounded-2xl p-8 flex flex-col justify-between min-h-[280px]">
                  <blockquote className="font-montserrat text-xl text-foreground leading-snug">
                    "Money follows value the way shadows follow light."
                  </blockquote>
                  <cite className="text-muted-foreground not-italic text-sm">— Anonymous (often cited in entrepreneurial circles)</cite>
                </div>

                {/* Tony Robbins - Pink Card */}
                <div className="bg-pink-100 rounded-2xl p-8 flex flex-col justify-between min-h-[280px]">
                  <span className="text-5xl text-pink-400 leading-none font-playfair">"</span>
                  <blockquote className="font-playfair text-lg leading-snug text-foreground">
                    The secret of wealth is simple: find a way to do more for others than anyone else does.
                  </blockquote>
                  <cite className="text-muted-foreground not-italic text-sm">— Tony Robbins</cite>
                </div>

                {/* Meaningful Problems - Dark Card */}
                <div className="bg-foreground text-background rounded-2xl p-8 flex flex-col justify-between min-h-[280px]">
                  <blockquote className="font-montserrat text-xl font-bold leading-snug">
                    "When you solve meaningful problems for enough people, wealth becomes inevitable."
                  </blockquote>
                  <cite className="text-primary not-italic font-medium text-sm">— Unknown</cite>
                </div>
              </div>

              {/* Row 4 */}
              <div className="grid md:grid-cols-3 gap-6">
                {/* Margaret Bonnano - Pink Card */}
                <div className="bg-pink-100 rounded-2xl p-8 flex flex-col justify-between min-h-[280px]">
                  <span className="text-5xl text-pink-400 leading-none font-playfair">"</span>
                  <blockquote className="font-playfair text-lg leading-snug text-foreground">
                    Being rich is having money; being wealthy is having time.
                  </blockquote>
                  <cite className="text-muted-foreground not-italic text-sm">— Margaret Bonnano, Author</cite>
                </div>

                {/* Rhonda Byrne - White Card with Orange Text */}
                <div className="bg-card border border-border rounded-2xl p-8 flex flex-col justify-between min-h-[280px]">
                  <blockquote className="text-lg text-primary leading-snug">
                    "To attract money, you must focus on wealth. It is impossible to bring more money into your life when you are noticing you do not have enough, because that means you are thinking thoughts that you do not have enough."
                  </blockquote>
                  <cite className="text-muted-foreground not-italic text-sm">Rhonda Byrne, author of The Secret</cite>
                </div>

                {/* Candace Bushnell - Dark Card */}
                <div className="bg-foreground text-background rounded-2xl p-8 flex flex-col justify-between min-h-[280px]">
                  <blockquote className="font-montserrat text-lg leading-snug">
                    Money follows art. Money wants what it can't buy. Class and talent. And remember while there's a talent for making money, it takes real talent to know how to spend it.
                  </blockquote>
                  <cite className="text-primary not-italic font-medium text-sm">Candace Bushnell</cite>
                </div>
              </div>

              {/* Row 5 */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* Oprah - Large Text Quote */}
                <div className="bg-gradient-to-br from-pink-50 to-orange-50 rounded-2xl p-8 flex flex-col justify-between min-h-[280px]">
                  <blockquote className="font-montserrat text-xl md:text-2xl text-foreground leading-snug">
                    "I had no idea that being my authentic self could make me as rich as I've become. If I had, I would have done it a lot earlier."
                  </blockquote>
                  <cite className="text-muted-foreground not-italic text-sm">— Oprah Winfrey</cite>
                </div>

                {/* Linda Davis Taylor - Simple Quote */}
                <div className="bg-card border border-border rounded-2xl p-8 flex flex-col justify-between min-h-[280px]">
                  <blockquote className="font-montserrat text-xl text-foreground leading-snug">
                    "Give a woman a dollar, and she can put it to good use. Teach her about how money really works, and she can change the world."
                  </blockquote>
                  <cite className="text-muted-foreground not-italic text-sm">— Linda Davis Taylor, former CEO, Clifford Swan Investment Counselors</cite>
                </div>
              </div>

              {/* Row 6 */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-pink-100 rounded-2xl p-8 flex flex-col justify-between min-h-[200px]">
                  <blockquote className="font-playfair text-xl leading-snug text-foreground">
                    "A woman's best protection is a little money of her own."
                  </blockquote>
                  <cite className="text-muted-foreground not-italic text-sm">— Clare Boothe Luce</cite>
                </div>

                <div className="bg-card border border-border rounded-2xl p-8 flex flex-col justify-between min-h-[200px]">
                  <blockquote className="font-montserrat text-xl text-foreground leading-snug">
                    "Friends and good manners will carry you where money won't go."
                  </blockquote>
                  <cite className="text-muted-foreground not-italic text-sm">— Margaret Walker</cite>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Closing Statement Section */}
        <section className="py-20 px-4 md:px-8">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <div className="space-y-4">
              <p className="text-2xl md:text-3xl font-bold text-foreground">Our mindset is growth.</p>
              <p className="text-2xl md:text-3xl font-bold text-foreground">Our mission is access.</p>
              <p className="text-2xl md:text-3xl font-bold text-foreground">Our commitment is to help you start, grow, and scale—in every way.</p>
            </div>

            <div className="space-y-2 pt-8">
              <p className="text-xl text-muted-foreground">This is where contribution becomes currency.</p>
              <p className="text-xl text-muted-foreground">This is where growth is fueled.</p>
              <p className="text-xl text-muted-foreground">This is where The $28T Global Rise is happening —together.</p>
            </div>
          </div>
        </section>

        {/* Final CTA Section */}
        <section className="py-16 px-4 md:px-8 bg-muted/20">
          <div className="max-w-4xl mx-auto text-center">
            <Link to="/assessment/lite">
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground px-12 py-6 text-lg font-semibold rounded-full">
                Start by Getting Your ONE Signal Free
              </Button>
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default ForYou;