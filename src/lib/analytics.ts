// Analytics utility for GA4 and PostHog

declare global {
  interface Window {
    gtag: (...args: unknown[]) => void;
    posthog: {
      capture: (event: string, properties?: Record<string, unknown>) => void;
      identify: (distinctId: string, properties?: Record<string, unknown>) => void;
      reset: () => void;
    };
  }
}

// GA4 Event Tracking
export const trackEvent = (
  eventName: string,
  parameters?: Record<string, unknown>
) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', eventName, parameters);
  }
  
  // Also send to PostHog if available
  if (typeof window !== 'undefined' && window.posthog) {
    window.posthog.capture(eventName, parameters);
  }
};

// Track page views (useful for SPA navigation)
export const trackPageView = (pagePath: string, pageTitle?: string) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', 'page_view', {
      page_path: pagePath,
      page_title: pageTitle || document.title,
    });
  }
  
  if (typeof window !== 'undefined' && window.posthog) {
    window.posthog.capture('$pageview', {
      $current_url: window.location.origin + pagePath,
    });
  }
};

// Identify user (for authenticated users)
export const identifyUser = (userId: string, traits?: Record<string, unknown>) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('set', 'user_id', userId);
    if (traits) {
      window.gtag('set', 'user_properties', traits);
    }
  }
  
  if (typeof window !== 'undefined' && window.posthog) {
    window.posthog.identify(userId, traits);
  }
};

// Reset user identity (for logout)
export const resetUser = () => {
  if (typeof window !== 'undefined' && window.posthog) {
    window.posthog.reset();
  }
};

// Common event helpers
export const analytics = {
  // User actions
  signUp: (method: string) => trackEvent('sign_up', { method }),
  login: (method: string) => trackEvent('login', { method }),
  logout: () => {
    trackEvent('logout');
    resetUser();
  },
  
  // Engagement
  buttonClick: (buttonName: string, location?: string) => 
    trackEvent('button_click', { button_name: buttonName, location }),
  
  formSubmit: (formName: string, success: boolean) => 
    trackEvent('form_submit', { form_name: formName, success }),
  
  // Content
  viewContent: (contentType: string, contentId: string) => 
    trackEvent('view_content', { content_type: contentType, content_id: contentId }),
  
  // E-commerce / Bookings
  beginCheckout: (value: number, currency?: string) => 
    trackEvent('begin_checkout', { value, currency: currency || 'USD' }),
  
  purchase: (transactionId: string, value: number, currency?: string) => 
    trackEvent('purchase', { transaction_id: transactionId, value, currency: currency || 'USD' }),
  
  // Custom
  custom: trackEvent,
};
