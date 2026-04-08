// Test Mode Configuration
// Set to true to blur invitation codes across the site during testing
// Set to false to make codes visible when ready for production

export const TEST_MODE = {
  // Blur invitation codes so testers can see they exist but can't read them
  blurInvitationCodes: true,
};

// Utility class for blurred content
export const getBlurClass = (shouldBlur: boolean = TEST_MODE.blurInvitationCodes) => 
  shouldBlur ? "blur-sm select-none pointer-events-none" : "";
