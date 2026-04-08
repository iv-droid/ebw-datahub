import { Link } from 'react-router-dom';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from '@/components/Footer';
import { FileText, Download } from 'lucide-react';

const whitepapers = [
  {
    title: "The RUB: Why Women Drive the Global Economy—But Lack Access to Capital and Contracts",
    description: "Women influence the majority of global consumer spending, shaping trillions of dollars in annual economic activity. Yet this influence has not translated into proportional access to capital, institutional contracts, or long-term wealth creation. This white paper explains why.",
    file: "/whitepapers/WP_TheRub_Women_and_Spend.pdf",
    source: "EBW.ONE Research & Data Division",
    date: "January 2026"
  },
  {
    title: "Why Capital Should Care: The Strategic Case for Investing in Women's Economic Power",
    description: "Women represent the largest remaining untapped engine of economic growth, profitability, and stability. This paper outlines why capital providers, corporations, and governments are increasingly compelled to engage women as economic leaders, founders, suppliers, and decision-makers.",
    file: "/whitepapers/Strategic_Case_Investing_in_Women.pdf",
    source: "EBW.ONE Research & Data Division",
    date: "January 2026"
  }
];

export default function Whitepapers() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <UniversalNavbar />
      
      <main className="flex-1 pt-20">
        {/* Hero Section */}
        <section className="py-16 px-4 md:px-8 bg-gradient-to-br from-primary/5 via-transparent to-accent/5">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="font-playfair text-4xl md:text-5xl lg:text-6xl text-gradient-gold mb-6">
              Whitepapers & Research
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Data-driven insights and research from EBW Worldwide on women's economic power, 
              capital access, and the strategic case for investing in women.
            </p>
          </div>
        </section>

        {/* Whitepapers Grid */}
        <section className="py-16 px-4 md:px-8">
          <div className="max-w-4xl mx-auto">
            <div className="grid gap-6">
              {whitepapers.map((paper, index) => (
                <a 
                  key={index}
                  href={paper.file} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="group bg-card rounded-2xl border border-border p-6 hover:border-primary/50 hover:shadow-lg transition-all duration-300"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                      <FileText className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-lg text-foreground group-hover:text-primary transition-colors mb-2">
                        {paper.title}
                      </h3>
                      <p className="text-muted-foreground text-sm mb-3">
                        {paper.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                        <span>{paper.source}</span>
                        <span>•</span>
                        <span>{paper.date}</span>
                        <span className="ml-auto flex items-center gap-1 text-primary font-medium">
                          <Download className="w-3 h-3" /> Download PDF
                        </span>
                      </div>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 px-4 md:px-8 bg-muted/20">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="font-playfair text-2xl md:text-3xl text-foreground mb-4">
              Stay Informed
            </h2>
            <p className="text-muted-foreground mb-6">
              New research and insights are published regularly. Join our community to be the first to access new whitepapers and reports.
            </p>
            <Link 
              to="/assessment/lite"
              className="inline-flex items-center justify-center px-6 py-3 bg-primary text-primary-foreground rounded-full font-medium hover:bg-primary/90 transition-colors"
            >
              Join The ONE Network
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
