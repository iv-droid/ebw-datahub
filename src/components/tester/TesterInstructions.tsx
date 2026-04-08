import { useState } from "react";
import { Video, Upload, Send, CheckCircle2, Zap, ChevronDown, AlertTriangle, MousePointerClick, Sparkles, X, HelpCircle } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";

const steps = [
  {
    icon: CheckCircle2,
    title: "Receive Instructions",
    description: "Review the project link and testing guidelines",
    accordionType: "instructions",
  },
  {
    icon: Video,
    title: "Record Your Screen",
    description: "Zoom is easy & ideal — no camera needed, just your voice & screen!",
    accordionType: "zoom",
  },
  {
    icon: Video,
    title: "Record Your Session",
    description: "Test the system while sharing your real-time thoughts",
    accordionType: "record",
  },
  {
    icon: Upload,
    title: "Upload Video",
    description: "Drag & drop your Zoom recording (auto-confirms!)",
    accordionType: "upload",
    isAutomatic: true,
  },
  {
    icon: Send,
    title: "All Done!",
    description: "Complete all steps and claim your 25 credits!",
    accordionType: "complete",
  },
];

const InstructionsAccordionContent = () => (
  <div className="space-y-6 text-sm">
    {/* Mission */}
    <div>
      <h4 className="font-semibold text-foreground mb-2">🧪 Your Mission</h4>
      <p className="text-muted-foreground">
        As a <span className="font-medium text-foreground">Confidential First Tester</span>, you are helping us build something the world has never seen. Your feedback directly shapes the future of this ecosystem.
      </p>
    </div>

    {/* See Your Profile Below */}
    <div className="bg-primary/10 border-2 border-primary/40 rounded-xl p-4">
      <h4 className="font-semibold text-primary mb-2 flex items-center gap-2">
        <span className="text-lg">👇</span> Your Personalized Profile is Below!
      </h4>
      <p className="text-muted-foreground">
        Scroll down to see <span className="font-medium text-foreground">your dedicated tester profile</span> with your checklist, video upload area, and a space to share any additional comments or feedback. Everything you need is in one place!
      </p>
    </div>

    {/* IMPORTANT: Open Another Browser */}
    <div className="bg-amber-500/10 border-2 border-amber-500/40 rounded-xl p-4">
      <h4 className="font-semibold text-amber-600 mb-2 flex items-center gap-2">
        <span className="text-lg">🌐</span> IMPORTANT: Open Another Browser Window
      </h4>
      <p className="text-muted-foreground mb-3">
        Keep this portal open for instructions. Open a <span className="font-medium text-foreground">separate browser window</span> to test the actual site.
      </p>
      <div className="bg-background/80 rounded-lg p-3 space-y-2">
        <div className="flex items-start gap-2">
          <span className="font-bold text-amber-600">1.</span>
          <p className="text-foreground">Open a new browser window (or incognito/private window for best results)</p>
        </div>
        <div className="flex items-start gap-2">
          <span className="font-bold text-amber-600">2.</span>
          <div>
            <p className="text-foreground">Go to: <span className="font-mono bg-muted px-2 py-0.5 rounded text-primary font-semibold">https://hub.ebw.one</span></p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <span className="font-bold text-amber-600">3.</span>
          <p className="text-foreground">Enter the site password: <span className="font-mono bg-primary/20 px-2 py-0.5 rounded text-primary font-bold">(provided in your welcome email)</span></p>
        </div>
      </div>
      <p className="text-xs text-amber-600/80 mt-3 italic">
        💡 Pro tip: Position both windows side-by-side so you can reference these instructions while testing!
      </p>
    </div>

    {/* CRITICAL: Assessment Instructions */}
    <div className="bg-red-500/10 border-2 border-red-500/40 rounded-xl p-4">
      <h4 className="font-semibold text-red-600 mb-2 flex items-center gap-2">
        <AlertTriangle className="h-5 w-5" /> CRITICAL: When You Complete the LITE Assessment
      </h4>
      <div className="space-y-3">
        <p className="text-foreground font-medium">
          When the assessment asks "Who invited you to ONE?" — please enter:
        </p>
        <div className="bg-background/80 rounded-lg p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground text-sm">Name:</span>
            <span className="font-mono bg-primary/20 px-3 py-1.5 rounded text-primary font-bold">Ingrid Vanderveldt</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground text-sm">Referral Code:</span>
            <span className="font-mono bg-primary/20 px-3 py-1.5 rounded text-primary font-bold">679AF336</span>
          </div>
        </div>
        <p className="text-muted-foreground text-sm">
          This is the CEO and founder of the platform. By entering her name and code, your feedback is directly attributed to this testing program.
        </p>
        <div className="bg-red-500/5 border border-red-500/30 rounded-lg p-3 mt-3">
          <p className="text-red-600 text-sm font-medium flex items-center gap-2">
            <X className="h-4 w-4" /> DO NOT use your Tester Portal access code here — that code is ONLY for logging into this portal, not for the assessment.
          </p>
        </div>
      </div>
    </div>

    {/* What to Navigate */}
    <Accordion type="single" collapsible className="w-full">
      <AccordionItem value="navigate" className="border-border/50">
        <AccordionTrigger className="text-sm font-medium hover:no-underline py-2">
          1. Experience the Site Like a New Member
        </AccordionTrigger>
        <AccordionContent>
          <ul className="space-y-1 text-muted-foreground ml-4">
            <li>• Homepage → Get Started flow</li>
            <li>• LITE Assessment at lite.ebw.one</li>
            <li>• Dashboard experience</li>
            <li>• Alexandra (Profile Builder)</li>
            <li>• ONE Board marketplace</li>
            <li>• BANXX credits & wallet</li>
            <li>• Pricing & membership options</li>
          </ul>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="record" className="border-border/50">
        <AccordionTrigger className="text-sm font-medium hover:no-underline py-2">
          2. Record Your Session (Zoom Screen Share)
        </AccordionTrigger>
        <AccordionContent>
          <ul className="space-y-1 text-muted-foreground ml-4">
            <li>• Share your screen</li>
            <li>• <span className="font-medium text-foreground">Talk out loud</span> — tell us what you're thinking, feeling, confused about</li>
            <li>• Don't hold back — confusion, frustration, and delight are all valuable</li>
          </ul>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="look-for" className="border-border/50">
        <AccordionTrigger className="text-sm font-medium hover:no-underline py-2">
          3. Look For These Specific Things
        </AccordionTrigger>
        <AccordionContent>
          <div className="grid grid-cols-2 gap-2 text-muted-foreground ml-4">
            <div><span className="font-medium">🐛 Bugs:</span> Errors, broken links</div>
            <div><span className="font-medium">😕 Confusion:</span> Where you got lost</div>
            <div><span className="font-medium">😍 Delight:</span> What you loved</div>
            <div><span className="font-medium">💡 Suggestions:</span> What's missing</div>
            <div><span className="font-medium">🎨 Design:</span> Professional? Trustworthy?</div>
            <div><span className="font-medium">📱 Mobile:</span> Test on phone too</div>
          </div>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="questions" className="border-border/50">
        <AccordionTrigger className="text-sm font-medium hover:no-underline py-2">
          4. Key Questions to Answer
        </AccordionTrigger>
        <AccordionContent>
          <ol className="space-y-1 text-muted-foreground ml-4 list-decimal list-inside">
            <li>Do you understand what EBW.ONE is after visiting the homepage?</li>
            <li>Is the value proposition clear? Would you join?</li>
            <li>Does the BANXX credit system make sense?</li>
            <li>Would you trust this platform with your profile/payments?</li>
            <li>What would stop you from becoming a member?</li>
            <li>What would make you EXCITED to invite others?</li>
          </ol>
        </AccordionContent>
      </AccordionItem>
    </Accordion>

    {/* Rewards */}
    <div className="bg-primary/5 rounded-lg p-4">
      <h4 className="font-semibold text-foreground mb-2">🎁 Your Rewards</h4>
      <div className="grid grid-cols-2 gap-4 text-muted-foreground">
        <div>
          <span className="font-medium text-foreground">Full session + video:</span>
          <span className="text-primary font-bold ml-2">25 BANXX Credits</span>
        </div>
        <div>
          <span className="font-medium text-foreground">Confirmed bug report:</span>
          <span className="text-primary font-bold ml-2">15-25 additional</span>
        </div>
      </div>
    </div>
  </div>
);

const ZoomSetupInstructions = () => {
  const [showBeginnerGuide, setShowBeginnerGuide] = useState(false);

  return (
    <div className="space-y-4 text-sm">
      {/* Reassuring note */}
      <div className="bg-primary/10 border border-primary/30 rounded-lg p-3">
        <p className="font-medium text-primary text-sm mb-1">🎥 Don't worry — this is easier than it sounds!</p>
        <p className="text-muted-foreground text-xs">
          We just need to capture your screen and hear your thoughts as you explore. <span className="font-medium text-foreground">No camera required</span> — you can test from bed in your PJs! We want your authentic reactions: where you get stuck, what you love, what's confusing, what's easy.
        </p>
      </div>

      {/* Beginner CTA */}
      <button
        onClick={() => setShowBeginnerGuide(true)}
        className="w-full flex items-center justify-center gap-2 text-primary hover:text-primary/80 text-sm font-medium py-2 px-3 bg-primary/5 hover:bg-primary/10 rounded-lg transition-colors border border-primary/20"
      >
        <HelpCircle className="w-4 h-4" />
        Never recorded your screen before? Click here for how to do it!
      </button>

      {/* Beginner Guide Dialog */}
      <AlertDialog open={showBeginnerGuide} onOpenChange={setShowBeginnerGuide}>
        <AlertDialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-lg">
              <Video className="w-5 h-5 text-primary" />
              Complete Beginner's Guide to Screen Recording
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="text-left space-y-4 mt-4">
                <div className="bg-primary/10 border border-primary/30 rounded-lg p-3">
                  <p className="text-foreground font-medium text-sm">🙌 Don't worry — this is super easy!</p>
                  <p className="text-muted-foreground text-xs mt-1">
                    You don't need to be tech-savvy. We'll walk you through every click. Your camera stays OFF — we only need your screen and voice!
                  </p>
                </div>

                <div className="space-y-4">
                  <h4 className="font-semibold text-foreground text-sm">Step-by-Step Instructions:</h4>
                  
                  <div className="space-y-3">
                    <div className="flex gap-3">
                      <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-bold text-primary-foreground">1</span>
                      </div>
                      <div>
                        <p className="font-medium text-foreground text-sm">Download Zoom (if you don't have it)</p>
                        <p className="text-muted-foreground text-xs">Go to <span className="font-mono bg-muted px-1 rounded">zoom.us/download</span> and install the free app</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-bold text-primary-foreground">2</span>
                      </div>
                      <div>
                        <p className="font-medium text-foreground text-sm">Open Zoom & Click "New Meeting"</p>
                        <p className="text-muted-foreground text-xs">You'll start a meeting with just yourself — that's exactly what we want!</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-bold text-primary-foreground">3</span>
                      </div>
                      <div>
                        <p className="font-medium text-foreground text-sm">Turn OFF Your Camera (optional but you can!)</p>
                        <p className="text-muted-foreground text-xs">Click the camera icon at the bottom to turn it off. We only need your screen!</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-bold text-primary-foreground">4</span>
                      </div>
                      <div>
                        <p className="font-medium text-foreground text-sm">Click the Green "Share Screen" Button</p>
                        <p className="text-muted-foreground text-xs">It's at the bottom of the Zoom window. Then select your browser window or "Desktop"</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-bold text-primary-foreground">5</span>
                      </div>
                      <div>
                        <p className="font-medium text-foreground text-sm">Click "Record" → "Record on this Computer"</p>
                        <p className="text-muted-foreground text-xs">Look for "Record" in the toolbar. You should see "Recording..." appear in the corner</p>
                        <p className="text-destructive text-xs mt-1 font-medium">⚠️ This is the most important step!</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-bold text-primary-foreground">6</span>
                      </div>
                      <div>
                        <p className="font-medium text-foreground text-sm">Start Testing & Talk Out Loud!</p>
                        <p className="text-muted-foreground text-xs">Navigate the site and share your thoughts as you go. "I'm clicking here because...", "This is confusing..."</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-bold text-primary-foreground">7</span>
                      </div>
                      <div>
                        <p className="font-medium text-foreground text-sm">When Done: Click "Stop Recording" then "End Meeting"</p>
                        <p className="text-muted-foreground text-xs">Zoom will automatically start converting your recording. <span className="font-medium">Wait for this to finish!</span> A progress bar will appear — don't close Zoom until it's done.</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-bold text-primary-foreground">8</span>
                      </div>
                      <div>
                        <p className="font-medium text-foreground text-sm">Find Your Recording File</p>
                        <p className="text-muted-foreground text-xs">After conversion, a folder should pop up automatically. If not, here's where to look:</p>
                        <div className="mt-2 space-y-2 text-xs">
                          <div className="bg-muted/50 rounded p-2">
                            <p className="font-medium text-foreground">🖥️ Mac:</p>
                            <p className="font-mono text-muted-foreground">/Users/[YourName]/Documents/Zoom/[Date Folder]</p>
                          </div>
                          <div className="bg-muted/50 rounded p-2">
                            <p className="font-medium text-foreground">💻 Windows:</p>
                            <p className="font-mono text-muted-foreground">C:\Users\[YourName]\Documents\Zoom\[Date Folder]</p>
                          </div>
                          <p className="text-muted-foreground">Look for the <span className="font-mono bg-muted px-1 rounded">.mp4</span> file — that's your video!</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Cloud Recording Warning */}
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">
                  <p className="font-medium text-amber-700 text-sm">⚠️ Recorded to Cloud by accident?</p>
                  <p className="text-muted-foreground text-xs mt-1">
                    If you selected "Record to the Cloud" instead of "Record on this Computer", your video is on Zoom's website:
                  </p>
                  <ol className="text-muted-foreground text-xs mt-2 list-decimal list-inside space-y-1">
                    <li>Go to <span className="font-mono bg-muted px-1 rounded">zoom.us</span> and sign in</li>
                    <li>Click <span className="font-medium">"Recordings"</span> in the left menu</li>
                    <li>Find your recording and click <span className="font-medium">"Download"</span></li>
                    <li>Save the MP4 file to your computer, then upload it here</li>
                  </ol>
                </div>

                <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3">
                  <p className="font-medium text-green-700 text-sm">✅ That's it! You did it!</p>
                  <p className="text-muted-foreground text-xs mt-1">
                    Now just upload your video file here and you're done. Easy peasy!
                  </p>
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="w-full">Got it, thanks!</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="space-y-3">
        <div className="flex gap-3">
          <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-bold text-primary-foreground">1</span>
          </div>
          <div>
            <p className="font-medium text-foreground">Open Zoom & Start a New Meeting</p>
            <p className="text-muted-foreground text-xs">Click "New Meeting" — you'll be the only participant (that's fine!)</p>
          </div>
        </div>

        <div className="flex gap-3">
          <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-bold text-primary-foreground">2</span>
          </div>
          <div>
            <p className="font-medium text-foreground">Share Your Screen</p>
            <p className="text-muted-foreground text-xs">Click the green <span className="font-medium">"Share Screen"</span> button at the bottom → Select your browser window or entire screen</p>
          </div>
        </div>

        <div className="flex gap-3">
          <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-bold text-primary-foreground">3</span>
          </div>
          <div>
            <p className="font-medium text-foreground">Start Recording</p>
            <p className="text-muted-foreground text-xs">Click <span className="font-medium">"Record"</span> in the toolbar → Choose <span className="font-medium">"Record on this Computer"</span></p>
            <p className="text-destructive text-xs mt-1 font-medium">⚠️ Make sure you see "Recording..." in the top-left corner!</p>
          </div>
        </div>
      </div>

      <div className="bg-primary/5 rounded-lg p-3">
        <p className="font-medium text-foreground text-xs">✅ You're ready!</p>
        <p className="text-muted-foreground text-xs mt-1">Once you see "Recording..." you can check this step off and move to Step 3.</p>
      </div>
    </div>
  );
};

const RecordingInstructions = () => (
  <div className="space-y-4 text-sm">
    {/* Warning */}
    <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-3 flex gap-2">
      <AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
      <div>
        <p className="font-medium text-destructive">Don't skip the recording!</p>
        <p className="text-muted-foreground text-xs mt-1">Your video is essential for us to improve the platform. No video = no credits.</p>
      </div>
    </div>

    <div className="space-y-3">
      <div className="flex gap-3">
        <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
          <span className="text-xs font-bold text-primary-foreground">1</span>
        </div>
        <div>
          <p className="font-medium text-foreground">Talk Out Loud as You Test</p>
          <p className="text-muted-foreground text-xs">Share your thoughts: "I'm clicking here because...", "This is confusing because...", "I love this!"</p>
        </div>
      </div>

      <div className="flex gap-3">
        <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
          <span className="text-xs font-bold text-primary-foreground">2</span>
        </div>
        <div>
          <p className="font-medium text-foreground">Test for 10-15 Minutes</p>
          <p className="text-muted-foreground text-xs">Focus on: Homepage → Get Started → LITE Assessment → Dashboard → Profile → BANXX</p>
        </div>
      </div>

      <div className="flex gap-3">
        <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
          <span className="text-xs font-bold text-primary-foreground">3</span>
        </div>
        <div>
          <p className="font-medium text-foreground">End Meeting When Done</p>
          <p className="text-muted-foreground text-xs">Click <span className="font-medium">"End"</span> → Zoom will automatically save & convert your video</p>
        </div>
      </div>

      <div className="flex gap-3">
        <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
          <span className="text-xs font-bold text-primary-foreground">4</span>
        </div>
        <div>
          <p className="font-medium text-foreground">Find Your Recording</p>
          <p className="text-muted-foreground text-xs">Zoom opens a folder with your video file (usually in Documents/Zoom). Look for the <span className="font-medium">.mp4</span> file.</p>
        </div>
      </div>
    </div>

    <div className="bg-primary/5 rounded-lg p-3">
      <p className="font-medium text-foreground text-xs">💡 Pro Tip</p>
      <p className="text-muted-foreground text-xs mt-1">Don't worry about making mistakes — we want to see your natural reactions!</p>
    </div>
  </div>
);

const UploadInstructions = () => (
  <div className="space-y-4 text-sm">
      <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3 flex gap-2">
        <Sparkles className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="font-medium text-green-700">Auto-complete step!</p>
          <p className="text-muted-foreground text-xs mt-1">Once you upload your video into your profile below and the video has been received on our end — this step will auto check that it is complete.</p>
        </div>
      </div>

    <div className="space-y-3">
      <div className="flex gap-3">
        <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
          <span className="text-xs font-bold text-primary-foreground">1</span>
        </div>
        <div>
          <p className="font-medium text-foreground">Scroll Down to Your Profile Card</p>
          <p className="text-muted-foreground text-xs">Your dedicated tester profile is below these instructions</p>
        </div>
      </div>

      <div className="flex gap-3">
        <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
          <span className="text-xs font-bold text-primary-foreground">2</span>
        </div>
        <div>
          <p className="font-medium text-foreground">Find the Upload Area</p>
          <p className="text-muted-foreground text-xs">Look for the drag & drop zone in your checklist</p>
        </div>
      </div>

      <div className="flex gap-3">
        <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
          <span className="text-xs font-bold text-primary-foreground">3</span>
        </div>
        <div>
          <p className="font-medium text-foreground">Drag & Drop Your .mp4 File</p>
          <p className="text-muted-foreground text-xs">Or click the upload area to browse your files</p>
        </div>
      </div>
    </div>

    <div className="bg-primary/5 rounded-lg p-3">
      <p className="font-medium text-foreground text-xs">📍 Where's my video?</p>
      <p className="text-muted-foreground text-xs mt-1">Usually in <span className="font-medium">Documents/Zoom</span> folder. Look for the .mp4 file from your recent meeting.</p>
    </div>
  </div>
);

const CompleteInstructions = () => (
  <div className="space-y-4 text-sm">
    <div>
      <h4 className="font-semibold text-foreground mb-2">📋 Your 5-Step Checklist</h4>
      <p className="text-muted-foreground text-xs">
        Your profile below has 5 checkboxes — here's how they work:
      </p>
    </div>

    <div className="space-y-2">
      <div className="flex items-start gap-2 p-2 rounded-lg bg-muted/30">
        <div className="w-5 h-5 rounded border-2 border-primary/50 flex items-center justify-center flex-shrink-0 mt-0.5">
          <span className="text-xs text-primary">✓</span>
        </div>
        <div>
          <p className="font-medium text-foreground text-xs">Step 1: Receive Instructions</p>
          <p className="text-muted-foreground text-xs">Manual checkbox — check when you've read the guidelines</p>
        </div>
      </div>

      <div className="flex items-start gap-2 p-2 rounded-lg bg-muted/30">
        <div className="w-5 h-5 rounded border-2 border-primary/50 flex items-center justify-center flex-shrink-0 mt-0.5">
          <span className="text-xs text-primary">✓</span>
        </div>
        <div>
          <p className="font-medium text-foreground text-xs">Step 2: Record Your Screen</p>
          <p className="text-muted-foreground text-xs">Manual checkbox — check when you're set up & recording</p>
        </div>
      </div>

      <div className="flex items-start gap-2 p-2 rounded-lg bg-muted/30">
        <div className="w-5 h-5 rounded border-2 border-primary/50 flex items-center justify-center flex-shrink-0 mt-0.5">
          <span className="text-xs text-primary">✓</span>
        </div>
        <div>
          <p className="font-medium text-foreground text-xs">Step 3: Record Your Session</p>
          <p className="text-muted-foreground text-xs">Manual checkbox — check when you've finished testing</p>
        </div>
      </div>

      <div className="flex items-start gap-2 p-2 rounded-lg bg-green-500/10 border border-green-500/20">
        <div className="w-5 h-5 rounded border-2 border-green-500 flex items-center justify-center flex-shrink-0 mt-0.5">
          <Sparkles className="w-3 h-3 text-green-600" />
        </div>
        <div>
          <p className="font-medium text-green-700 text-xs">Step 4: Upload Video — AUTOMATIC!</p>
          <p className="text-muted-foreground text-xs">This checks itself when we receive your video</p>
        </div>
      </div>

      <div className="flex items-start gap-2 p-2 rounded-lg bg-muted/30">
        <div className="w-5 h-5 rounded border-2 border-primary/50 flex items-center justify-center flex-shrink-0 mt-0.5">
          <span className="text-xs text-primary">✓</span>
        </div>
        <div>
          <p className="font-medium text-foreground text-xs">Step 5: All Done!</p>
          <p className="text-muted-foreground text-xs">Manual checkbox — check to complete & claim your 25 credits! 🎉</p>
        </div>
      </div>
    </div>

    <div className="bg-primary/5 rounded-lg p-3">
      <p className="font-medium text-foreground text-xs">🎁 What happens next?</p>
      <p className="text-muted-foreground text-xs mt-1">Once all 5 steps are checked, a popup will let you claim your 25 BANXX credits instantly!</p>
    </div>
  </div>
);

export const TesterInstructions = () => {
  const [openStep, setOpenStep] = useState<string | null>(null);

  const getStepContent = (accordionType: string) => {
    switch (accordionType) {
      case "instructions":
        return <InstructionsAccordionContent />;
      case "zoom":
        return <ZoomSetupInstructions />;
      case "record":
        return <RecordingInstructions />;
      case "upload":
        return <UploadInstructions />;
      case "complete":
        return <CompleteInstructions />;
      default:
        return null;
    }
  };

  const getStepTitle = (accordionType: string) => {
    const step = steps.find(s => s.accordionType === accordionType);
    return step?.title || "";
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-6">
      <div className="flex items-center gap-2 mb-4">
        <Zap className="w-5 h-5 text-primary" />
        <h3 className="font-semibold text-foreground">Testing Instructions</h3>
      </div>
      
      {/* Welcome message */}
      <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-xl p-4 mb-6 border border-primary/20">
        <p className="text-foreground text-sm font-medium mb-2">
          🎉 Welcome to Your Dedicated Tester Portal!
        </p>
        <p className="text-muted-foreground text-sm">
          Everything you need is right here in one place. Your personal checklist below will guide you through each step — just follow along and check off as you go. It's designed to be quick, easy, smooth — and fun!
        </p>
      </div>

      {/* Quick summary - matches 5 steps exactly */}
      <div className="bg-muted/30 rounded-lg p-4 mb-6 border border-border/50">
        <p className="text-xs text-muted-foreground font-medium mb-3">📋 The 5 Steps (same as your checklist below):</p>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
          <div className="flex items-center gap-2 text-xs">
            <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
              <span className="text-[10px] font-bold text-primary-foreground">1</span>
            </div>
            <span className="text-muted-foreground">Receive Instructions</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
              <span className="text-[10px] font-bold text-primary-foreground">2</span>
            </div>
            <span className="text-muted-foreground">Record Screen</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
              <span className="text-[10px] font-bold text-primary-foreground">3</span>
            </div>
            <span className="text-muted-foreground">Record Session</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
              <span className="text-[10px] font-bold text-white">4</span>
            </div>
            <span className="text-muted-foreground">Upload <span className="text-green-600 font-medium">(auto!)</span></span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
              <span className="text-[10px] font-bold text-primary-foreground">5</span>
            </div>
            <span className="text-muted-foreground">All Done!</span>
          </div>
        </div>
      </div>

      {/* Clickable hint */}
      <div className="flex flex-col gap-2 mb-4 bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">
        <div className="flex items-center gap-2">
          <MousePointerClick className="w-4 h-4 text-primary" />
          <p className="text-sm text-primary font-medium">Click each card for an overview of instructions</p>
        </div>
        <p className="text-xs text-muted-foreground">
          <strong className="text-foreground">PLEASE NOTE!</strong> DO NOT TAKE ACTION YET! Finish reading this overview and THEN scroll down to access your personal tester window. It is there in YOUR PERSONAL PROFILE that you will take action and submit your video and any other notes you may have. Thank you!
        </p>
      </div>

      {/* Cards grid - clicking opens dialog instead of inline accordion */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const isAutomatic = step.isAutomatic;
          return (
            <div 
              key={index}
              onClick={() => setOpenStep(step.accordionType)}
              className={`flex flex-col gap-2 text-left w-full p-3 rounded-xl border-2 transition-all cursor-pointer shadow-sm hover:shadow-md ${
                isAutomatic 
                  ? 'border-green-500/50 bg-green-500/5 hover:border-green-500 hover:bg-green-500/10' 
                  : 'border-primary/30 bg-primary/5 hover:border-primary hover:bg-primary/10'
              }`}
            >
              <div className="flex items-center gap-2">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                  isAutomatic ? 'bg-green-500' : 'bg-primary'
                }`}>
                  <span className="text-xs font-bold text-white">{index + 1}</span>
                </div>
                <ChevronDown className={`h-3 w-3 ${
                  isAutomatic ? 'text-green-600' : 'text-primary'
                }`} />
              </div>
              <div>
                <h4 className="font-medium text-foreground text-xs leading-tight">{step.title}</h4>
                <p className="text-muted-foreground text-[10px] mt-1 leading-tight">{step.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Dialog for step content */}
      <Dialog open={!!openStep} onOpenChange={(open) => !open && setOpenStep(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {openStep && (
                <>
                  <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center">
                    <span className="text-xs font-bold text-primary-foreground">
                      {steps.findIndex(s => s.accordionType === openStep) + 1}
                    </span>
                  </div>
                  {getStepTitle(openStep)}
                </>
              )}
            </DialogTitle>
          </DialogHeader>
          <div className="mt-4">
            {openStep && getStepContent(openStep)}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
