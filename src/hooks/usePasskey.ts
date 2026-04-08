import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

// Check if WebAuthn is supported
export const isWebAuthnSupported = () => {
  return window.PublicKeyCredential !== undefined;
};

// Check if platform authenticator is available (fingerprint, Face ID, etc.)
export const isPlatformAuthenticatorAvailable = async (): Promise<boolean> => {
  if (!isWebAuthnSupported()) return false;
  try {
    return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
};

// Generate a random challenge
const generateChallenge = (): ArrayBuffer => {
  const challenge = new Uint8Array(32);
  crypto.getRandomValues(challenge);
  return challenge.buffer as ArrayBuffer;
};

// Convert ArrayBuffer to base64url string
const bufferToBase64url = (buffer: ArrayBuffer): string => {
  const bytes = new Uint8Array(buffer);
  let str = '';
  for (const byte of bytes) {
    str += String.fromCharCode(byte);
  }
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
};

// Convert base64url string to ArrayBuffer
const base64urlToBuffer = (base64url: string): ArrayBuffer => {
  const base64 = base64url.replace(/-/g, '+').replace(/_/g, '/');
  const padding = '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(base64 + padding);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
};

interface PasskeyCredential {
  id: string;
  rawId: string;
  publicKey: string;
  userId: string;
  createdAt: string;
}

const PASSKEY_STORAGE_KEY = 'passkey_credentials';

// Store credential in localStorage (in production, use a database)
const storeCredential = (credential: PasskeyCredential) => {
  const existing = getStoredCredentials();
  const updated = existing.filter(c => c.id !== credential.id);
  updated.push(credential);
  localStorage.setItem(PASSKEY_STORAGE_KEY, JSON.stringify(updated));
};

const getStoredCredentials = (): PasskeyCredential[] => {
  try {
    const stored = localStorage.getItem(PASSKEY_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const getCredentialForUser = (userId: string): PasskeyCredential | undefined => {
  const credentials = getStoredCredentials();
  return credentials.find(c => c.userId === userId);
};

export function usePasskey() {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  // Register a new passkey for the current user
  const registerPasskey = useCallback(async (userId: string, userEmail: string) => {
    if (!isWebAuthnSupported()) {
      toast({
        title: 'Not Supported',
        description: 'Passkeys are not supported on this device/browser.',
        variant: 'destructive',
      });
      return false;
    }

    setLoading(true);
    try {
      const challenge = generateChallenge();
      
      const publicKeyCredentialCreationOptions: PublicKeyCredentialCreationOptions = {
        challenge,
        rp: {
          name: 'ONE DataHub',
          id: window.location.hostname,
        },
        user: {
          id: new TextEncoder().encode(userId).buffer as ArrayBuffer,
          name: userEmail,
          displayName: userEmail.split('@')[0],
        },
        pubKeyCredParams: [
          { alg: -7, type: 'public-key' }, // ES256
          { alg: -257, type: 'public-key' }, // RS256
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
          residentKey: 'required',
        },
        timeout: 60000,
        attestation: 'none',
      };

      const credential = await navigator.credentials.create({
        publicKey: publicKeyCredentialCreationOptions,
      }) as PublicKeyCredential;

      if (!credential) {
        throw new Error('Failed to create credential');
      }

      const response = credential.response as AuthenticatorAttestationResponse;
      
      // Store the credential
      storeCredential({
        id: credential.id,
        rawId: bufferToBase64url(credential.rawId),
        publicKey: bufferToBase64url(response.getPublicKey() || new ArrayBuffer(0)),
        userId,
        createdAt: new Date().toISOString(),
      });

      toast({
        title: 'Passkey Registered',
        description: 'You can now sign in with your fingerprint or Face ID.',
      });

      return true;
    } catch (error: any) {
      console.error('Passkey registration error:', error);
      
      if (error.name === 'NotAllowedError') {
        toast({
          title: 'Cancelled',
          description: 'Passkey registration was cancelled.',
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Registration Failed',
          description: error.message || 'Failed to register passkey.',
          variant: 'destructive',
        });
      }
      return false;
    } finally {
      setLoading(false);
    }
  }, [toast]);

  // Authenticate with a passkey
  const authenticateWithPasskey = useCallback(async (): Promise<{ userId: string } | null> => {
    if (!isWebAuthnSupported()) {
      toast({
        title: 'Not Supported',
        description: 'Passkeys are not supported on this device/browser.',
        variant: 'destructive',
      });
      return null;
    }

    setLoading(true);
    try {
      const credentials = getStoredCredentials();
      
      if (credentials.length === 0) {
        toast({
          title: 'No Passkeys Found',
          description: 'Please sign in with email first, then set up a passkey.',
          variant: 'destructive',
        });
        return null;
      }

      const challenge = generateChallenge();

      const publicKeyCredentialRequestOptions: PublicKeyCredentialRequestOptions = {
        challenge,
        rpId: window.location.hostname,
        allowCredentials: credentials.map(cred => ({
          id: base64urlToBuffer(cred.rawId),
          type: 'public-key' as const,
          transports: ['internal'] as AuthenticatorTransport[],
        })),
        userVerification: 'required',
        timeout: 60000,
      };

      const assertion = await navigator.credentials.get({
        publicKey: publicKeyCredentialRequestOptions,
      }) as PublicKeyCredential;

      if (!assertion) {
        throw new Error('Failed to get credential');
      }

      // Find the matching credential
      const matchedCredential = credentials.find(c => c.id === assertion.id);
      
      if (!matchedCredential) {
        throw new Error('Credential not found');
      }

      return { userId: matchedCredential.userId };
    } catch (error: any) {
      console.error('Passkey authentication error:', error);
      
      if (error.name === 'NotAllowedError') {
        toast({
          title: 'Cancelled',
          description: 'Authentication was cancelled.',
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Authentication Failed',
          description: error.message || 'Failed to authenticate with passkey.',
          variant: 'destructive',
        });
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, [toast]);

  // Check if user has a passkey registered
  const hasPasskeyForUser = useCallback((userId: string): boolean => {
    return !!getCredentialForUser(userId);
  }, []);

  // Check if any passkeys are registered on this device
  const hasAnyPasskeys = useCallback((): boolean => {
    return getStoredCredentials().length > 0;
  }, []);

  return {
    registerPasskey,
    authenticateWithPasskey,
    hasPasskeyForUser,
    hasAnyPasskeys,
    loading,
  };
}
