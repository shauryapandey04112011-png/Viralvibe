import React, { useState } from 'react';

type CurrencyCode = 'USD' | 'EUR' | 'INR' | 'GBP';

interface Currency {
  code: CurrencyCode;
  symbol: string;
  rate: number;
}

const currencies: Record<CurrencyCode, Currency> = {
  USD: { code: 'USD', symbol: '$', rate: 1 },
  EUR: { code: 'EUR', symbol: '€', rate: 0.92 },
  INR: { code: 'INR', symbol: '₹', rate: 83 },
  GBP: { code: 'GBP', symbol: '£', rate: 0.79 },
};

const Pricing: React.FC = () => {
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyCode>('USD');
  const [isYearly, setIsYearly] = useState(false);

  const convertPrice = (usdPrice: number) => {
    const currency = currencies[selectedCurrency];
    const price = usdPrice * currency.rate;
    const finalPrice = isYearly ? price * 0.8 : price; // 20% discount for yearly
    return Math.floor(finalPrice);
  };

  const planFeatures = [
    { name: "Daily Analyses", basic: "1/day", pro: "Unlimited", enterprise: "Unlimited" },
    { name: "AI Intelligence", basic: "Flash-Lite", pro: "Advanced AI", enterprise: "Custom Model" },
    { name: "Deep Thinking Mode", basic: false, pro: true, enterprise: true },
    { name: "Real-time Trends", basic: false, pro: true, enterprise: true },
    { name: "Ad-Free Studio", basic: false, pro: true, enterprise: true },
    { name: "Priority Support", basic: false, pro: "24h Response", enterprise: "Dedicated Manager" },
    { name: "API Access", basic: false, pro: false, enterprise: true },
  ];

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-12 animate-in fade-in slide-in-from-bottom-8 duration-1000 pb-32">
      {/* Hero Section */}
      <div className="text-center mb-20 relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-500/10 blur-[120px] -z-10 rounded-full"></div>
        <div className="inline-flex items-center px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full mb-6">
          <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em]">Join 12,400+ Top Creators</span>
        </div>
        <h2 className="text-6xl md:text-8xl font-black text-white tracking-tighter mb-6">
          Level Up Your <span className="gradient-text">Virality.</span>
        </h2>
        <p className="text-gray-400 max-w-2xl mx-auto text-lg md:text-xl font-medium leading-relaxed mb-12">
          Stop guessing why you aren't growing. Use the world's most advanced Video AI to dissect trends before they happen.
        </p>

        {/* Pricing Controls */}
        <div className="flex flex-col md:flex-row items-center justify-center space-y-6 md:space-y-0 md:space-x-10">
          <div className="flex items-center space-x-3 bg-gray-900/80 backdrop-blur-xl p-2 rounded-2xl border border-white/5 shadow-2xl">
            <button 
              onClick={() => setIsYearly(false)}
              className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${!isYearly ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' : 'text-gray-500 hover:text-gray-300'}`}
            >
              Monthly
            </button>
            <button 
              onClick={() => setIsYearly(true)}
              className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center ${isYearly ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' : 'text-gray-500 hover:text-gray-300'}`}
            >
              Yearly <span className="ml-2 bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full text-[9px]">-20%</span>
            </button>
          </div>

          <div className="flex items-center space-x-3 group">
            <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Region:</span>
            <select 
              value={selectedCurrency}
              onChange={(e) => setSelectedCurrency(e.target.value as CurrencyCode)}
              className="bg-gray-900 border border-white/10 rounded-xl px-4 py-2 text-xs font-black text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 appearance-none cursor-pointer pr-8 relative"
            >
              {Object.keys(currencies).map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Pricing Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-32">
        <PriceCard 
          name="Starter" 
          price={0} 
          desc="For testing the waters."
          features={["1 AI Analysis daily", "Standard Viral Score", "Community Pulse access", "Ad-supported"]}
          cta="Get Started"
          currency={currencies[selectedCurrency].symbol}
        />
        <PriceCard 
          name="Pro Creator" 
          price={convertPrice(29)} 
          desc="For scaling your audience."
          features={["Unlimited Analyses", "Advanced Intelligence Engine", "Deep Strategy Thinking", "Real-time Trend Search", "Ad-Free Experience", "Priority Queueing"]}
          cta="Upgrade to Pro"
          highlight
          currency={currencies[selectedCurrency].symbol}
        />
        <PriceCard 
          name="Agency" 
          price={convertPrice(99)} 
          desc="For teams & brands."
          features={["5 Team Seats", "Custom Brand Tone AI", "Full CSV Export", "API Access (Beta)", "Weekly Strategy Call", "Account Management"]}
          cta="Contact Sales"
          currency={currencies[selectedCurrency].symbol}
        />
      </div>

      {/* Pro Feature Showcase */}
      <div className="mb-32">
        <h3 className="text-3xl font-black text-center text-white mb-16 uppercase tracking-widest">The Pro Advantage</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <ProFeature icon="🧠" title="Thinking Budget" desc="Pro uses high-token thinking to analyze content nuances that basic models miss." />
          <ProFeature icon="🌐" title="Grounding" desc="We sync with the live web to tell you what's viral *right now*, not months ago." />
          <ProFeature icon="⚡" title="Turbo Speed" desc="Pro users skip the processing queue with dedicated cloud instances." />
          <ProFeature icon="📈" title="Growth Roadmap" desc="Personalized 30-day strategy based on your unique creator DNA." />
        </div>
      </div>

      {/* Comparison Table */}
      <div className="glass-card rounded-[3.5rem] overflow-hidden border-white/5 mb-32 hidden md:block">
        <div className="p-10 border-b border-white/5 bg-gray-900/30">
          <h3 className="text-xl font-black text-white uppercase tracking-widest">Full Feature Breakdown</h3>
        </div>
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-white/5">
              <th className="p-8 text-[10px] font-black text-gray-500 uppercase tracking-widest">Capability</th>
              <th className="p-8 text-[10px] font-black text-gray-500 uppercase tracking-widest text-center">Starter</th>
              <th className="p-8 text-[10px] font-black text-indigo-400 uppercase tracking-widest text-center bg-indigo-500/5">Pro</th>
              <th className="p-8 text-[10px] font-black text-gray-500 uppercase tracking-widest text-center">Agency</th>
            </tr>
          </thead>
          <tbody>
            {planFeatures.map((f, i) => (
              <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="p-8 text-sm font-bold text-gray-300">{f.name}</td>
                <td className="p-8 text-sm font-medium text-gray-500 text-center">{typeof f.basic === 'boolean' ? (f.basic ? '✓' : '—') : f.basic}</td>
                <td className="p-8 text-sm font-black text-white text-center bg-indigo-500/5">{typeof f.pro === 'boolean' ? (f.pro ? '✓' : '—') : f.pro}</td>
                <td className="p-8 text-sm font-medium text-gray-500 text-center">{typeof f.enterprise === 'boolean' ? (f.enterprise ? '✓' : '—') : f.enterprise}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Testimonial Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-32">
        <Testimonial author="Sarah K." niche="Lifestyle" quote="I went from 200 views to 50k after implementing the AI Hook suggestions. Pro is non-negotiable." />
        <Testimonial author="Marcus Digital" niche="Tech" quote="The trend grounding feature is worth the price alone. It predicted current boom patterns perfectly." />
        <Testimonial author="Elena Studio" niche="Beauty" quote="Unlimited analyses allowed me to test 20 different clips before posting. My viral rate tripled." />
      </div>

      {/* FAQ */}
      <div className="max-w-3xl mx-auto space-y-6">
        <h3 className="text-3xl font-black text-center text-white mb-12">Common Questions</h3>
        <FAQItem q="Can I cancel my subscription?" a="Absolutely. You can cancel at any time from your account settings with zero friction. You'll keep access until the billing period ends." />
        <FAQItem q="Which AI model do you use?" a="Pro users get full access to latest advanced vision models, enhanced with live web grounding for real-time trend data." />
        <FAQItem q="Do you offer student discounts?" a="Yes! Contact our support team with a valid .edu email for a 50% discount on any yearly plan." />
      </div>
    </div>
  );
};

const PriceCard = ({ name, price, desc, features, cta, highlight = false, currency }: { name: string, price: number, desc: string, features: string[], cta: string, highlight?: boolean, currency: string }) => (
  <div className={`glass-card p-12 rounded-[3.5rem] flex flex-col relative transition-all duration-700 hover:translate-y-[-10px] ${highlight ? 'border-indigo-500/50 bg-[#0f172a] ring-2 ring-indigo-500/20 scale-105 shadow-[0_0_80px_rgba(99,102,241,0.15)] z-10' : 'border-white/5 opacity-80 hover:opacity-100'}`}>
    {highlight && (
      <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-indigo-500 text-white px-6 py-2 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl">
        Creator Choice
      </div>
    )}
    
    <div className="mb-10">
      <h3 className="text-3xl font-black text-white mb-2">{name}</h3>
      <p className="text-sm font-medium text-gray-500">{desc}</p>
    </div>

    <div className="mb-10 flex items-baseline">
      <span className="text-5xl font-black text-white">{currency}{price}</span>
      <span className="text-gray-500 ml-3 font-bold text-lg">/mo</span>
    </div>

    <div className="space-y-4 mb-12 flex-grow">
      {features.map(f => (
        <div key={f} className="flex items-start text-sm font-medium text-gray-400">
          <div className="w-5 h-5 bg-indigo-500/10 rounded-lg flex items-center justify-center mr-4 mt-0.5 text-indigo-400">✓</div>
          {f}
        </div>
      ))}
    </div>

    <button className={`w-full py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all ${highlight ? 'gradient-bg text-white shadow-2xl shadow-indigo-500/40 hover:scale-[1.02] active:scale-95' : 'bg-white/5 hover:bg-white/10 text-white border border-white/10'}`}>
      {cta}
    </button>
  </div>
);

const ProFeature = ({ icon, title, desc }: { icon: string, title: string, desc: string }) => (
  <div className="p-8 glass-card rounded-[2.5rem] border-white/5 hover:border-indigo-500/30 transition-all duration-500 group">
    <div className="w-14 h-14 bg-gray-900 border border-white/10 rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform">{icon}</div>
    <h4 className="text-sm font-black text-white uppercase tracking-widest mb-3">{title}</h4>
    <p className="text-xs text-gray-500 leading-relaxed font-medium">{desc}</p>
  </div>
);

const Testimonial = ({ author, niche, quote }: { author: string, niche: string, quote: string }) => (
  <div className="glass-card p-10 rounded-[3rem] border-white/5 relative bg-gradient-to-br from-white/[0.02] to-transparent">
    <div className="text-4xl text-indigo-500/20 mb-6">"</div>
    <p className="text-sm font-medium text-gray-300 leading-relaxed mb-8 italic">{quote}</p>
    <div className="flex items-center space-x-4">
      <div className="w-10 h-10 gradient-bg rounded-xl flex items-center justify-center font-black text-xs">{author[0]}</div>
      <div>
        <div className="text-xs font-black text-white">{author}</div>
        <div className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">{niche} Creator</div>
      </div>
    </div>
  </div>
);

const FAQItem = ({ q, a }: { q: string, a: string }) => (
  <div className="p-8 rounded-[2.5rem] bg-gray-900/40 border border-white/5 hover:border-indigo-500/20 transition-all cursor-default group">
    <h4 className="text-lg font-bold text-white mb-3 group-hover:text-indigo-400 transition-colors">{q}</h4>
    <p className="text-sm text-gray-400 leading-relaxed font-medium">{a}</p>
  </div>
);

export default Pricing;