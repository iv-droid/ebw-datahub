import { useState } from 'react';
import { ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { format } from 'date-fns';

export function EarlyMemberAnnouncement() {
  const [isOpen, setIsOpen] = useState(false);
  const today = format(new Date(), 'MMMM d, yyyy');

  return (
    <div className="rounded-2xl bg-gradient-to-r from-[hsl(330,70%,55%)] to-[hsl(340,75%,60%)] p-5 shadow-lg">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger className="w-full">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-white/20">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div className="text-left">
                <h3 className="text-white font-bold text-sm md:text-base" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                  ✨ IMPORTANT NOTE TO INVITED EARLY MEMBER GUESTS ✨
                </h3>
                <p className="text-white/80 text-xs mt-0.5">
                  Updated as of {today} from EBWONE Headquarters in Austin TX
                </p>
              </div>
            </div>
            <div className="p-1.5 rounded-full bg-white/20 flex-shrink-0">
              {isOpen ? (
                <ChevronUp className="w-4 h-4 text-white" />
              ) : (
                <ChevronDown className="w-4 h-4 text-white" />
              )}
            </div>
          </div>
        </CollapsibleTrigger>
        
        <CollapsibleContent>
          <div className="mt-4 pt-4 border-t border-white/20 text-white/95 text-sm leading-relaxed space-y-4">
            <p className="font-semibold">Hi EBWONE Network Members! We are so excited to support you to see all you will create, do, grow and expand here in The ONE Network. There are so many powerful ways you can grow your connections, your know-how, and your business inside the platform.</p>
            
            <p>
              We are actively working on development of a custom capability that will allow you to create your own projects—applications, websites, portals, and even white-label versions of EBW.ONE—with MentorIV right beside you to support every step.
            </p>
            
            <p>
              That said, we ask for your grace as we move as fast as possible while building what we believe is the last frontier of the global economy—the way business was always meant to be done.
            </p>
            
            <p>
              You'll see ongoing updates here in the platform, in SPARK, and via email (based on your preferences), as you allow us the honor of serving as your daily mentor, guide, executive assistant, accountability partner—and more.
            </p>
            
            <p className="font-semibold">
              Sound good? 😊 Ready to Roll?! Let's Build!
            </p>
            
            <p className="font-semibold italic">xo- IV</p>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
