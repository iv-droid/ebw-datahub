import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const quotes = [
  { quote: "Women are key to prosperity.", author: "Warren Buffett" },
  { quote: "When we invest in women, we invest in a powerful source of global development.", author: "Melinda Gates" },
  { quote: "Money is only a tool. It will take you wherever you wish, but it will not replace you as the driver.", author: "Ayn Rand" },
  { quote: "The ONE Network is where value creation is a natural magnet for wealth.", author: "Ingrid Vanderveldt" },
  { quote: "Value creation is the only legitimate source of wealth.", author: "Peter Drucker" },
  { quote: "Money is a by-product of value creation.", author: "Naval Ravikant" },
  { quote: "Money follows value the way shadows follow light.", author: "Anonymous" },
  { quote: "The secret of wealth is simple: find a way to do more for others than anyone else does.", author: "Tony Robbins" },
  { quote: "When you solve meaningful problems for enough people, wealth becomes inevitable.", author: "Unknown" },
  { quote: "Being rich is having money; being wealthy is having time.", author: "Margaret Bonnano, Author" },
  { quote: "To attract money, you must focus on wealth. It is impossible to bring more money into your life when you are noticing you do not have enough, because that means you are thinking thoughts that you do not have enough.", author: "Rhonda Byrne, author of The Secret" },
  { quote: "Money follows art. Money wants what it can't buy. Class and talent. And remember while there's a talent for making money, it takes real talent to know how to spend it.", author: "Candace Bushnell" },
  { quote: "I had no idea that being my authentic self could make me as rich as I've become. If I had, I would have done it a lot earlier.", author: "Oprah Winfrey" },
  { quote: "Give a woman a dollar, and she can put it to good use. Teach her about how money really works, and she can change the world.", author: "Linda Davis Taylor, former CEO, Clifford Swan Investment Counselors" },
  { quote: "A woman's best protection is a little money of her own.", author: "Clare Boothe Luce" },
  { quote: "Friends and good manners will carry you where money won't go.", author: "Margaret Walker" },
];

export default function About() {
  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />
      <div className="h-16" />
      
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="container relative">
          <div className="max-w-4xl mx-auto text-center">
            <p className="text-sm font-medium text-primary mb-4 tracking-wide">Turning 80% of global consumer spend into organized, capital deployable power</p>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              Moving the needle on access, innovation, investment & the future of our communities &{' '}<span className="italic text-gradient-gold">global economy.</span>
            </h1>
            <p className="text-xl md:text-2xl font-bold text-foreground mb-4">
              From idea to income. From ambition to ownership.
            </p>
            <p className="text-lg text-muted-foreground mb-6 max-w-3xl mx-auto">
              Build, grow, and scale with the system, tools, capital pathways, and global network designed to help you claim your position & help you win.
            </p>
            <p className="text-base text-muted-foreground mb-8 max-w-3xl mx-auto">
              With the tools, technology, mentorship, and access to build meaningful connections, grow & scale the business you love, and unlock curated opportunities—where proven talent and value creation become magnets for capital, contracts, partnerships, and economic global growth.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center text-lg font-medium">
              <span>Build what you envision.</span>
              <span className="hidden sm:block">•</span>
              <span>Earn what you deserve.</span>
              <span className="hidden sm:block">•</span>
              <span>Go as far as you're willing to go.</span>
            </div>
          </div>
        </div>
      </section>

      {/* Who We Are Section */}
      <section className="py-16 bg-muted/30">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold mb-8 text-center">Who We Are</h2>
            <div className="space-y-6 text-lg text-muted-foreground">
              <p>
                We are a global economic movement and operating system—inspired by women, built for women, and open to the innovators who build alongside them. We believe meaningful, lasting impact happens through execution, not just education—and we are building the infrastructure to make it happen at scale.
              </p>
              <p>
                We exist to help you build businesses, generate income, access capital AND contracts, and scale—for generations to come. Built on relationships that create authentic connections & value and that are a natural magnet for wealth.
              </p>
              <p>
                The ONE Network is a place where you can come—regardless of money, background, education, mentors, or geography—and grow. A place where you are seen, heard, celebrated, sought out, and valued. From women creating and inheriting trillions, to women in parts of the world where they aren't even allowed to hold a bank account.
              </p>
              <p>
                Inside The ONE Network, we use cash and traditional currency as well as leveraging <Link to="/wallet" className="text-primary hover:underline">BANXX</Link>—a new contribution-based currency that rewards value creation, not just money changing hands. BANXX allows you to earn, access, and unlock opportunity through participation, knowledge-sharing, collaboration, and leadership. When you get your <Link to="/get-started" className="text-primary hover:underline">ONE Signal</Link>, you immediately start earning credits in your <Link to="/wallet" className="text-primary hover:underline">BANXX</Link> account that can be redeemed in the ONE Network and places that accept BANXX.
              </p>
              <p>
                Connect, activate, and do business with impact-focused, wealth-building women leaders, entrepreneurs and innovators with the Fortune 2000, investors, policy makers and philanthropists seeking to do business together.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quotes Section */}
      <section className="py-16">
        <div className="container">
          <h2 className="text-3xl font-bold mb-12 text-center">18 Quotes on Value Creation, Community Building and Wealth</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {quotes.map((item, index) => (
              <div key={index} className="bg-muted/30 rounded-xl p-6 border">
                <blockquote className="text-foreground italic mb-4">
                  "{item.quote}"
                </blockquote>
                <cite className="text-sm text-muted-foreground not-italic">
                  — {item.author}
                </cite>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container text-center">
          <h2 className="text-3xl font-bold mb-4">You're closer than you think.</h2>
          <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
            The tools exist. The network is here. The opportunity is real. Now it's your move.
          </p>
          <Button asChild size="lg" variant="secondary">
            <Link to="/assessment/lite">Start by Getting Your ONE Signal Free</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
