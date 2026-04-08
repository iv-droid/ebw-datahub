const phrases = [
  "from idea to income",
  "from ambition to ownership",
  "claim your position & win",
  "one billion strong",
  "give. get. grow.",
  "you belong here",
  "80% of consumer spend = organized power",
  "empowered women empower women",
  "access · innovation · investment",
  "dream as big as you want",
  "the future is NOW",
  "build, grow, and scale",
  "$4B in capital represented and growing",
];

const EbwTicker = () => {
  return (
    <div className="bg-primary overflow-hidden whitespace-nowrap py-2.5">
      <div className="animate-ticker inline-flex">
        {[...phrases, ...phrases].map((phrase, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-3 px-6 text-sm font-display font-bold uppercase tracking-widest text-primary-foreground"
          >
            {phrase}
            <span className="text-accent">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
};

export default EbwTicker;
