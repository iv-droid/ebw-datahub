import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';

export interface BusinessNeed {
  description: string;
  budgetType: 'cash' | 'banxx' | 'both';
  budgetAmount: string;
  timeline: string;
}

interface BusinessNeedsScreenProps {
  onComplete: (needs: BusinessNeed[]) => void;
  onBack: () => void;
  currentStep: number;
  totalSteps: number;
}

const TIMELINE_OPTIONS = [
  { id: 'immediate', label: 'Immediate' },
  { id: 'within_week', label: 'Within a week' },
  { id: 'within_month', label: 'Within a month' },
  { id: '2_6_months', label: '2-6 months' },
  { id: 'this_year', label: 'This year' },
  { id: 'later', label: 'Later down the road' },
];

const BUDGET_TYPE_OPTIONS = [
  { id: 'cash' as const, label: 'Cash' },
  { id: 'banxx' as const, label: 'BANXX' },
  { id: 'both' as const, label: 'Cash + BANXX' },
];

const emptyNeed = (): BusinessNeed => ({
  description: '',
  budgetType: 'both',
  budgetAmount: '',
  timeline: '',
});

export const BusinessNeedsScreen = ({
  onComplete,
  onBack,
  currentStep,
  totalSteps,
}: BusinessNeedsScreenProps) => {
  const [needs, setNeeds] = useState<BusinessNeed[]>([emptyNeed()]);

  const progress = ((currentStep + 1) / totalSteps) * 100;

  const updateNeed = (index: number, field: keyof BusinessNeed, value: string) => {
    setNeeds(prev => prev.map((n, i) => (i === index ? { ...n, [field]: value } : n)));
  };

  const addNeed = () => {
    if (needs.length < 3) {
      setNeeds(prev => [...prev, emptyNeed()]);
    }
  };

  const removeNeed = (index: number) => {
    if (needs.length > 1) {
      setNeeds(prev => prev.filter((_, i) => i !== index));
    }
  };

  const filledNeeds = needs.filter(n => n.description.trim() && n.timeline);
  const canContinue = filledNeeds.length >= 1;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col">
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="shrink-0 text-slate-600 hover:text-slate-900"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <span className="text-sm font-medium text-slate-500">
              {currentStep + 1}/{totalSteps}
            </span>
          </div>
          <Progress value={progress} className="h-1" />
        </div>
      </header>

      <main className="flex-1 px-4 py-8">
        <div className="max-w-xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-6"
          >
            <p className="text-primary font-bold text-lg tracking-wide mb-2">
              GIVE. GET. GROW.
            </p>
            <h2 className="text-2xl md:text-3xl font-serif font-medium text-slate-900 mb-3">
              What are YOUR top business needs?
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed mb-3">
              EBW.ONE is about facilitating in-network connections, opportunities and deal making for everyone. In addition to helping you gain access to the access, opportunities and growth you seek, we would like to know what products, services, and solutions you are seeking to help you grow. We also ask for the budget you have (or not) for those items.
            </p>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800 leading-relaxed">
              <strong>Pro tip!</strong> Remember… if you are tight on currency or without a budget — you can offer to pay in <strong>BANXX only</strong> (you start earning the moment your profile goes live). You can also do a hybrid — BANXX + cash, or cash if you want to hold onto your BANXX credits.
            </div>
          </motion.div>

          <div className="space-y-6">
            {needs.map((need, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-xl border border-slate-200 p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-700">
                    Need #{index + 1}
                  </span>
                  {needs.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeNeed(index)}
                      className="h-8 w-8 text-slate-400 hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label className="text-sm text-slate-600 mb-1 block">
                    What do you need?
                  </label>
                  <Textarea
                    value={need.description}
                    onChange={(e) => updateNeed(index, 'description', e.target.value)}
                    placeholder="e.g., I need a digital marketer, someone for my TikTok, a fundraiser, a gardener..."
                    className="resize-none"
                    rows={2}
                  />
                </div>

                {/* Budget Type */}
                <div>
                  <label className="text-sm text-slate-600 mb-2 block">
                    How would you pay?
                  </label>
                  <div className="flex gap-2">
                    {BUDGET_TYPE_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => updateNeed(index, 'budgetType', opt.id)}
                        className={`flex-1 py-2 px-3 rounded-lg border text-sm font-medium transition-all ${
                          need.budgetType === opt.id
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Budget Amount */}
                <div>
                  <label className="text-sm text-slate-600 mb-1 block">
                    Estimated budget{need.budgetType === 'banxx' ? ' (BANXX credits)' : need.budgetType === 'both' ? ' (cash + BANXX)' : ' ($)'}
                  </label>
                  <Input
                    value={need.budgetAmount}
                    onChange={(e) => updateNeed(index, 'budgetAmount', e.target.value)}
                    placeholder={
                      need.budgetType === 'banxx'
                        ? 'e.g., 50 BANXX'
                        : need.budgetType === 'both'
                        ? 'e.g., $500 + 25 BANXX'
                        : 'e.g., $1,000'
                    }
                  />
                </div>

                {/* Timeline */}
                <div>
                  <label className="text-sm text-slate-600 mb-2 block">
                    How soon are you ready to buy?
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {TIMELINE_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => updateNeed(index, 'timeline', opt.id)}
                        className={`py-2 px-3 rounded-lg border text-sm font-medium transition-all ${
                          need.timeline === opt.id
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}

            {needs.length < 3 && (
              <Button
                variant="outline"
                onClick={addNeed}
                className="w-full border-dashed border-slate-300 text-slate-500 hover:text-slate-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add another need ({needs.length}/3)
              </Button>
            )}

            <div className="text-center pt-4">
              <Button
                onClick={() => onComplete(filledNeeds)}
                disabled={!canContinue}
                className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-3 rounded-lg text-lg"
              >
                Continue
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
