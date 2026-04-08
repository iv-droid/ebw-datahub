import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { 
  Heart, 
  Plane, 
  Laptop, 
  Shield, 
  ShieldCheck,
  Baby, 
  Building2, 
  Wallet, 
  GraduationCap,
  Car,
  Home,
  Briefcase,
  Users,
  ArrowRight,
  Gift,
  ChevronDown,
  ExternalLink,
  Megaphone
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

// Owners Group Data
const ownersGroup = [
  {
    name: "Steve Felice",
    title: "Board Member & Investor",
    bio: "Former President of Dell Consumer and former President & COO, Dell Inc. A seasoned executive with decades of experience in global technology leadership.",
    image_url: "/experts/steve-felice.png",
    linkedin_url: "https://www.linkedin.com/in/steve-felice-6b751586/"
  },
  {
    name: "Haroon Mokhtarzada",
    title: "Investor & Entrepreneur",
    bio: "Serial entrepreneur and investor. Co-founder of Truebill (acquired by Rocket Companies) and experienced venture builder.",
    image_url: "/experts/haroon-mokhtarzada.png",
    linkedin_url: "https://www.linkedin.com/in/haroonmokhtarzada/"
  },
  {
    name: "Ingrid Vanderveldt",
    title: "Founder & CEO, EBW Worldwide",
    bio: "Named one of Oprah's SuperSoul 100 Global Leaders, ranked #1 Super Connector by Fast Company, and recipient of the Forbes 'Entrepreneur in Excellence Award.'",
    image_url: "https://cuqwnemqbphzbztnkqsf.supabase.co/storage/v1/object/public/profile-images/headshots/iv_at_ingridvanderveldt.com_1767208988475.jpeg",
    linkedin_url: "https://www.linkedin.com/in/ingridvanderveldt/"
  }
];

// US States data
const usStates = [
  { name: "Alabama", galleryPath: "/gallery/usa/alabama" },
  { name: "Alaska", galleryPath: "/gallery/usa/alaska" },
  { name: "Arizona", galleryPath: "/gallery/usa/arizona" },
  { name: "Arkansas", galleryPath: "/gallery/usa/arkansas" },
  { name: "California", galleryPath: "/gallery/usa/california" },
  { name: "Colorado", galleryPath: "/gallery/usa/colorado" },
  { name: "Connecticut", galleryPath: "/gallery/usa/connecticut" },
  { name: "Delaware", galleryPath: "/gallery/usa/delaware" },
  { name: "Florida", galleryPath: "/gallery/usa/florida" },
  { name: "Georgia", galleryPath: "/gallery/usa/georgia" },
  { name: "Hawaii", galleryPath: "/gallery/usa/hawaii" },
  { name: "Idaho", galleryPath: "/gallery/usa/idaho" },
  { name: "Illinois", galleryPath: "/gallery/usa/illinois" },
  { name: "Indiana", galleryPath: "/gallery/usa/indiana" },
  { name: "Iowa", galleryPath: "/gallery/usa/iowa" },
  { name: "Kansas", galleryPath: "/gallery/usa/kansas" },
  { name: "Kentucky", galleryPath: "/gallery/usa/kentucky" },
  { name: "Louisiana", galleryPath: "/gallery/usa/louisiana" },
  { name: "Maine", galleryPath: "/gallery/usa/maine" },
  { name: "Maryland", galleryPath: "/gallery/usa/maryland" },
  { name: "Massachusetts", galleryPath: "/gallery/usa/massachusetts" },
  { name: "Michigan", galleryPath: "/gallery/usa/michigan" },
  { name: "Minnesota", galleryPath: "/gallery/usa/minnesota" },
  { name: "Mississippi", galleryPath: "/gallery/usa/mississippi" },
  { name: "Missouri", galleryPath: "/gallery/usa/missouri" },
  { name: "Montana", galleryPath: "/gallery/usa/montana" },
  { name: "Nebraska", galleryPath: "/gallery/usa/nebraska" },
  { name: "Nevada", galleryPath: "/gallery/usa/nevada" },
  { name: "New Hampshire", galleryPath: "/gallery/usa/new-hampshire" },
  { name: "New Jersey", galleryPath: "/gallery/usa/new-jersey" },
  { name: "New Mexico", galleryPath: "/gallery/usa/new-mexico" },
  { name: "New York", galleryPath: "/gallery/usa/new-york" },
  { name: "North Carolina", galleryPath: "/gallery/usa/north-carolina" },
  { name: "North Dakota", galleryPath: "/gallery/usa/north-dakota" },
  { name: "Ohio", galleryPath: "/gallery/usa/ohio" },
  { name: "Oklahoma", galleryPath: "/gallery/usa/oklahoma" },
  { name: "Oregon", galleryPath: "/gallery/usa/oregon" },
  { name: "Pennsylvania", galleryPath: "/gallery/usa/pennsylvania" },
  { name: "Rhode Island", galleryPath: "/gallery/usa/rhode-island" },
  { name: "South Carolina", galleryPath: "/gallery/usa/south-carolina" },
  { name: "South Dakota", galleryPath: "/gallery/usa/south-dakota" },
  { name: "Tennessee", galleryPath: "/gallery/usa/tennessee" },
  { name: "Texas", galleryPath: "/gallery/usa/texas" },
  { name: "Utah", galleryPath: "/gallery/usa/utah" },
  { name: "Vermont", galleryPath: "/gallery/usa/vermont" },
  { name: "Virginia", galleryPath: "/gallery/usa/virginia" },
  { name: "Washington", galleryPath: "/gallery/usa/washington" },
  { name: "West Virginia", galleryPath: "/gallery/usa/west-virginia" },
  { name: "Wisconsin", galleryPath: "/gallery/usa/wisconsin" },
  { name: "Wyoming", galleryPath: "/gallery/usa/wyoming" },
];

// Regional Diplomacy Gallery Data - grouped by regions matching LITE assessment
const diplomacyRegions = [
  {
    region: "North America",
    countries: [
      { name: "Canada", galleryPath: "/gallery/canada" },
      { name: "United States", galleryPath: "/gallery/usa", hasStates: true },
    ]
  },
  {
    region: "Latin America & Caribbean",
    countries: [
      { name: "Brazil", galleryPath: "/gallery/brazil" },
      { name: "Chile", galleryPath: "/gallery/chile" },
      { name: "Colombia", galleryPath: "/gallery/colombia" },
      { name: "Haiti", galleryPath: "/gallery/haiti" },
      { name: "Mexico", galleryPath: "/gallery/mexico" },
    ]
  },
  {
    region: "Europe",
    countries: [
      { name: "Austria", galleryPath: "/gallery/austria" },
      { name: "Bosnia and Herzegovina", galleryPath: "/gallery/bosnia" },
      { name: "Croatia", galleryPath: "/gallery/croatia" },
      { name: "France", galleryPath: "/gallery/france" },
      { name: "Germany", galleryPath: "/gallery/germany" },
      { name: "Holland", galleryPath: "/gallery/holland" },
      { name: "Iceland", galleryPath: "/gallery/iceland" },
      { name: "Ireland", galleryPath: "/gallery/ireland" },
      { name: "Norway", galleryPath: "/gallery/norway" },
      { name: "Spain", galleryPath: "/gallery/spain" },
      { name: "Turkey", galleryPath: "/gallery/turkey" },
      { name: "United Kingdom", galleryPath: "/gallery/uk" },
    ]
  },
  {
    region: "Middle East",
    countries: [
      { name: "Bahrain", galleryPath: "/gallery/bahrain" },
      { name: "UAE", galleryPath: "/gallery/uae" },
    ]
  },
  {
    region: "Central Asia & Russia",
    countries: [
      { name: "Kazakhstan", galleryPath: "/gallery/kazakhstan" },
      { name: "Russia", galleryPath: "/gallery/russia" },
    ]
  },
  {
    region: "Asia Pacific",
    countries: [
      { name: "Brunei", galleryPath: "/gallery/brunei" },
      { name: "China", galleryPath: "/gallery/china" },
      { name: "India", galleryPath: "/gallery/india" },
      { name: "South Korea", galleryPath: "/gallery/korea" },
      { name: "Malaysia", galleryPath: "/gallery/malaysia" },
      { name: "Sri Lanka", galleryPath: "/gallery/sri-lanka" },
    ]
  },
  {
    region: "Africa",
    countries: [
      { name: "Egypt", galleryPath: "/gallery/egypt" },
      { name: "Kenya", galleryPath: "/gallery/kenya" },
      { name: "Morocco", galleryPath: "/gallery/morocco" },
      { name: "Namibia", galleryPath: "/gallery/namibia" },
      { name: "South Africa", galleryPath: "/gallery/south-africa" },
      { name: "Uganda", galleryPath: "/gallery/uganda" },
    ]
  },
];

const OwnersGroupSection = () => {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <div className="mt-8 max-w-3xl mx-auto">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <Button 
            variant="outline" 
            className="w-full justify-between text-lg font-semibold py-6 border-primary/30 hover:bg-primary/5"
          >
            Meet Our Owners Group
            <ChevronDown className={`h-5 w-5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-4">
          <div className="grid gap-6">
            {ownersGroup.map((owner) => (
              <div 
                key={owner.name}
                className="flex flex-col sm:flex-row gap-4 p-4 bg-card rounded-xl border border-border"
              >
                <div className="w-24 h-24 sm:w-32 sm:h-32 flex-shrink-0 mx-auto sm:mx-0">
                  <img 
                    src={owner.image_url} 
                    alt={owner.name}
                    className="w-full h-full object-cover rounded-lg"
                  />
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <h4 className="text-lg font-bold text-foreground">{owner.name}</h4>
                  <p className="text-sm text-primary font-medium mb-2">{owner.title}</p>
                  <p className="text-sm text-muted-foreground mb-3">{owner.bio}</p>
                  {owner.linkedin_url && (
                    <a 
                      href={owner.linkedin_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                    >
                      LinkedIn <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
};

const DiplomacyGallerySection = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [statesOpen, setStatesOpen] = useState(false);
  const navigate = useNavigate();
  
  return (
    <div className="mt-8 max-w-4xl mx-auto">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <Button 
            variant="outline" 
            className="w-full justify-between text-lg font-semibold py-6 border-primary/30 hover:bg-primary/5"
          >
            Explore EBW's Global Diplomacy & Speaking Work
            <ChevronDown className={`h-5 w-5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-4">
          {/* Descriptor Text */}
          <div className="mb-6 p-4 bg-muted/30 rounded-lg border border-border text-muted-foreground space-y-4">
            <p>
              During her tenure as the first Entrepreneur in Residence at Dell and as a member of the United Nations Foundation Global Entrepreneurs Council, our Founder & CEO, Ingrid Vanderveldt, has continued to expand her work globally in collaboration with the U.S. State Department, Embassies, Consulates, and international partners. She leads diplomacy-focused engagements, initiatives, and high-level conversations, and serves as a global speaker on critical issues including global economic policy, national security, innovation, job creation, women's economic empowerment, data, technology, AI, investment, and financial strategy.
            </p>
            <p>
              Grounded in U.S. policy and strategic priorities, she specializes in structuring strong, economically viable bilateral opportunities that benefit all parties—while advancing initiatives that create measurable impact, expanded access to opportunity, and sustainable economic growth for women through partnerships with the EBW and Vanderveldt.Co families of companies.
            </p>
          </div>
          <div className="grid gap-6">
            {diplomacyRegions.map((region) => (
              <div key={region.region} className="p-4 bg-card rounded-xl border border-border">
                <h4 className="text-lg font-bold text-foreground mb-3">{region.region}</h4>
                <div className="flex flex-wrap gap-2">
                  {region.countries.map((country) => (
                    <div key={country.name} className="flex flex-col gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1 hover:bg-primary/10 hover:border-primary"
                        onClick={() => navigate(country.galleryPath)}
                      >
                        {country.name}
                        <ArrowRight className="h-3 w-3" />
                      </Button>
                      
                      {/* Nested US States Dropdown */}
                      {country.hasStates && (
                        <Collapsible open={statesOpen} onOpenChange={setStatesOpen}>
                          <CollapsibleTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              className="gap-1 text-xs text-muted-foreground hover:text-primary"
                            >
                              Explore by State
                              <ChevronDown className={`h-3 w-3 transition-transform duration-200 ${statesOpen ? 'rotate-180' : ''}`} />
                            </Button>
                          </CollapsibleTrigger>
                          <CollapsibleContent className="mt-2">
                            <div className="p-3 bg-muted/50 rounded-lg border border-border max-h-64 overflow-y-auto">
                              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1">
                                {usStates.map((state) => (
                                  <Button
                                    key={state.name}
                                    variant="ghost"
                                    size="sm"
                                    className="justify-start text-xs h-8 hover:bg-primary/10"
                                    onClick={() => navigate(state.galleryPath)}
                                  >
                                    {state.name}
                                  </Button>
                                ))}
                              </div>
                            </div>
                          </CollapsibleContent>
                        </Collapsible>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
};

const Benefits = () => {
  const navigate = useNavigate();

  const benefitCategories = [
    {
      icon: Wallet,
      title: "Bookkeeping & Accounting",
      description: "Professional bookkeeping, tax preparation, and accounting services tailored for growing businesses.",
      color: "bg-teal-500"
    },
    {
      icon: Baby,
      title: "Childcare",
      description: "Vetted childcare solutions, backup care services, and family support resources for working parents.",
      color: "bg-pink-500"
    },
    {
      icon: GraduationCap,
      title: "Education & Training",
      description: "Professional development, certifications, and executive education at discounted rates.",
      color: "bg-indigo-500"
    },
    {
      icon: Briefcase,
      title: "Financial Services",
      description: "Business banking, payment processing, and financial planning services with member benefits.",
      color: "bg-slate-600"
    },
    {
      icon: Heart,
      title: "Healthcare",
      description: "Access quality healthcare plans, telemedicine, and wellness programs at preferred member rates.",
      color: "bg-rose-500"
    },
    {
      icon: Home,
      title: "Home Office",
      description: "Ergonomic furniture, home office equipment, and productivity tools for remote work.",
      color: "bg-cyan-500"
    },
    {
      icon: Users,
      title: "HR & Talent",
      description: "Recruiting platforms, payroll services, and HR tools to build and manage your team.",
      color: "bg-violet-500"
    },
    {
      icon: Shield,
      title: "Insurance",
      description: "Business liability, professional indemnity, and personal coverage options tailored for entrepreneurs.",
      color: "bg-emerald-500"
    },
    {
      icon: Building2,
      title: "Legal Services",
      description: "Business formation, contracts, IP protection, and legal consultation at preferred rates.",
      color: "bg-amber-500"
    },
    {
      icon: Megaphone,
      title: "Media",
      description: "Preferred pricing on world-class training, PR firms, media outlets.",
      color: "bg-fuchsia-500"
    },
    {
      icon: Building2,
      title: "Office & Workspace",
      description: "Co-working spaces, virtual offices, and meeting room access across global locations.",
      color: "bg-orange-500"
    },
    {
      icon: ShieldCheck,
      title: "Personalized Security",
      description: "As your profile and your wealth continue to grow, get preferred rates to protect you, your family & your most valuable assets.",
      color: "bg-stone-600"
    },
    {
      icon: Laptop,
      title: "Technology",
      description: "Preferred pricing on software, hardware, and digital tools essential for modern business operations.",
      color: "bg-purple-500"
    },
    {
      icon: Car,
      title: "Transportation",
      description: "Fleet discounts, car rentals, and rideshare credits for business travel needs.",
      color: "bg-gray-600"
    },
    {
      icon: Plane,
      title: "Travel",
      description: "Exclusive travel discounts, business class upgrades, and curated experiences for entrepreneurs on the move.",
      color: "bg-blue-500"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />
      {/* Hero Section with CTA */}
      <section className="py-16 bg-gradient-to-br from-primary/10 via-background to-secondary/10">
        <div className="container">
          <div className="max-w-4xl mx-auto text-center">
            {/* Gift Card CTA */}
            <Button 
              size="lg"
              className="mb-8 gap-2 bg-primary hover:bg-primary/90 text-white shadow-lg"
              onClick={() => navigate('/pricing')}
            >
              <Gift className="h-5 w-5" />
              Buy BANXX Gift Cards!
              <ArrowRight className="h-4 w-4" />
            </Button>

            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Additional Member Benefits
            </h1>

            {/* Powerful Messaging */}
            <div className="bg-card rounded-xl p-8 shadow-lg border border-primary/20 text-left space-y-6">
              <p className="text-xl font-semibold text-primary">
                We Help The New Wealth Builders Grow Both Top & Bottom Line By Turning Consumer Purchasing Power (80% of Household Spend) into Organized Structural Capital Power.
              </p>

              <div className="space-y-4 text-muted-foreground">
                <p>
                  Yes, it is true that when studies say women "control 80% of global consumer decisions," they mean:
                </p>

                <ul className="list-disc list-inside space-y-1 pl-4">
                  <li>Women choose which brand of laundry detergent to buy.</li>
                  <li>Women choose which doctor the family sees.</li>
                  <li>Women choose which school supplies the kids use.</li>
                </ul>

                <p className="font-medium text-foreground pt-2">
                  That is not the same as:
                </p>

                <ul className="list-disc list-inside space-y-1 pl-4">
                  <li>Women deciding where corporations procure their $5B supply chain.</li>
                  <li>Women choosing which companies banks lend $200M to.</li>
                  <li>Women in charge of allocating $100M+ venture funds.</li>
                  <li>Women underwriting private equity deals.</li>
                </ul>

                <p>
                  Women may choose what to buy, but they historically haven't controlled the money being spent — especially at scale. This is critically important because consumer choice cannot be leveraged into:
                </p>

                <ul className="list-disc list-inside space-y-1 pl-4">
                  <li>Business loans</li>
                  <li>Growth capital</li>
                  <li>Corporate contracts</li>
                  <li>Government tenders</li>
                  <li>Institutional investment</li>
                </ul>

                <p className="text-lg font-bold text-primary pt-4">
                  Until now.
                </p>

              </div>

              {/* Orange Call-to-Action Box */}
              <div className="bg-orange-500 rounded-xl p-6 mt-6 text-white">
                <p className="text-lg font-medium mb-4">
                  EBW.ONE's model is designed to transform women's historically uncoordinated economic influence into structured, trackable, investable, and capital-deployable power.
                </p>
                <p className="text-lg font-medium mb-4">
                  Through the ONE Signal, we create curated and personalized opportunities that support the benefit and growth of all Member customers, while delivering aligned value for Member partners, investors, policymakers, and Fortune 2000 companies.
                </p>
                <p className="text-lg font-medium">
                  Together, we are building a new global financial ecosystem that expands access, strengthens markets, and unlocks significant economic growth for all participants.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Grid */}
      <section className="py-10">
        <div className="container">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-4">Member Resource Categories</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              By leveraging our collective purchasing power and brand, EBW advocates for and secures 
              trusted world-class solutions with aligned partners at preferred pricing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {benefitCategories.map((benefit, index) => (
              <Card 
                key={index} 
                className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer border-2 hover:border-primary/30"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <div className={`${benefit.color} p-3 rounded-lg text-white`}>
                      <benefit.icon className="h-6 w-6" />
                    </div>
                    <CardTitle className="text-lg font-bold">{benefit.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {benefit.description}
                  </p>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="mt-4 gap-1 text-primary hover:text-primary/80 p-0"
                  >
                    Coming Soon
                    <ArrowRight className="h-3 w-3" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Investors Section */}
      <section className="py-10 bg-muted/30">
        <div className="container">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-4">Member Resource Catalogue: Investors, Impact Investors, Family Offices and Donors</h2>
            <div className="text-muted-foreground max-w-3xl mx-auto space-y-4">
              <p>
                Through partnership, we enable our Members to build fluency in the criteria that matter most to capital providers when making strategic financial decisions.
              </p>
              <p>
                By building the processes, pathways, and systems that align opportunity with readiness, we personalize and curate the ONE Signals, generating outcomes that create shared value across the ecosystem.
              </p>
            </div>
            
            {/* Owners Group Collapsible */}
            <OwnersGroupSection />
          </div>
        </div>
      </section>

      {/* Policy Makers Section */}
      <section className="py-10">
        <div className="container">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-4">Learn About Policy Makers, Government Opportunities & Some of EBW's Diplomacy & Speaking Work Around the World</h2>
            
            <div className="max-w-3xl mx-auto text-left space-y-6 mt-8">
              <p className="text-muted-foreground leading-relaxed">
                ONE Network Members understand that building fluency around what wealth creators and builders value — and aligning incentives accordingly — is foundational to supporting leaders and governments working to create safer, more sustainable, and economically prosperous communities and nations.
              </p>
              
              <p className="text-muted-foreground leading-relaxed">
                If there is one lesson our Founder has learned through her diplomacy work around the world, it is that public–private partnerships that advance innovation, job creation, and responsible capital formation are essential to long-term economic resilience and security for all.
              </p>
              
              <p className="text-muted-foreground leading-relaxed">
                The ONE Network is a results-driven ecosystem grounded in merit, with performance and readiness recognized through the Official, Certified, and Verified ONE Signal and Badge system.
              </p>
              
              <p className="text-muted-foreground leading-relaxed">
                Here, we are pleased to showcase leaders and initiatives that recognize this merit — and EBW.ONE's model, designed to transform historically uncoordinated economic influence into structured, trackable, investable, and capital-deployable power. With this shared understanding, we create new pathways for dialogue, collaboration, and contracts that surface, expand, and enable world-class innovation and opportunities for mutual growth.
              </p>
            </div>
            
            {/* Diplomacy Gallery Collapsible */}
            <DiplomacyGallerySection />
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-16 bg-gradient-to-r from-primary/10 to-secondary/10">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center">
            <h3 className="text-2xl font-bold mb-4">Ready to Access Member Benefits?</h3>
            <p className="text-muted-foreground mb-6">
              Join The ONE Network to unlock preferred pricing and exclusive access to trusted partners.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                onClick={() => navigate('/pricing')}
                className="gap-2"
              >
                View Membership Options
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                onClick={() => navigate('/assessment/lite')}
              >
                Start by Getting Your ONE Signal Free
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Benefits;
