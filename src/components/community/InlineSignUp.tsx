import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/hooks/use-toast';
import { UserPlus, LogIn } from 'lucide-react';

export function InlineSignUp() {
  const { signUp, signIn } = useAuth();
  const [mode, setMode] = useState<'signup' | 'signin'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    if (mode === 'signup') {
      if (!fullName.trim()) {
        toast({ title: 'Name required', variant: 'destructive' });
        setSubmitting(false);
        return;
      }
      const { error } = await signUp(email, password, fullName);
      if (error) {
        toast({ title: 'Sign up failed', description: error.message, variant: 'destructive' });
      } else {
        toast({ title: '🎉 Account created!', description: 'Check your email to verify, then come back to write your review.' });
      }
    } else {
      const { error } = await signIn(email, password);
      if (error) {
        toast({ title: 'Sign in failed', description: error.message, variant: 'destructive' });
      }
    }
    setSubmitting(false);
  };

  return (
    <div className="max-w-md mx-auto mt-8 p-6 rounded-2xl border-2 border-ebw-hotpink/20 bg-card">
      <div className="text-center mb-5">
        <UserPlus className="w-8 h-8 text-ebw-hotpink mx-auto mb-2" />
        <h3 className="font-display font-bold text-lg text-foreground">
          {mode === 'signup' ? 'Create a Free Account to Write Reviews' : 'Sign In to Write Reviews'}
        </h3>
        <p className="text-sm text-muted-foreground mt-1">
          Join 30,000+ members shaping the $28 trillion economy
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {mode === 'signup' && (
          <div className="space-y-1">
            <Label>Full Name</Label>
            <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your name" required />
          </div>
        )}
        <div className="space-y-1">
          <Label>Email</Label>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" required />
        </div>
        <div className="space-y-1">
          <Label>Password</Label>
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required minLength={6} />
        </div>
        <Button type="submit" disabled={submitting} className="w-full bg-ebw-hotpink hover:bg-ebw-hotpink/90 text-primary-foreground font-display font-bold rounded-full py-5">
          {submitting ? 'Please wait...' : mode === 'signup' ? 'Create Free Account' : 'Sign In'}
        </Button>
      </form>

      <p className="text-center text-xs text-muted-foreground mt-4">
        {mode === 'signup' ? (
          <>Already have an account?{' '}<button onClick={() => setMode('signin')} className="text-ebw-hotpink font-semibold hover:underline">Sign in</button></>
        ) : (
          <>Need an account?{' '}<button onClick={() => setMode('signup')} className="text-ebw-hotpink font-semibold hover:underline">Sign up free</button></>
        )}
      </p>
    </div>
  );
}
