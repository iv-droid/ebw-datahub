/**
 * Pitch Deck Agent
 * 
 * Agent Contract V1 - Airbnb-style investor pitch deck generator
 */

export { PitchDeckAgentChat } from './PitchDeckAgentChat';
export { PitchDeckOutput } from './PitchDeckOutput';
export { generatePitchDeckOutput, formatCurrency, getStageLabel, getFundingGoalLabel } from './pitchDeckEngine';
export { mapCFOToPitchDeck, formatCFOForSlide } from './cfoAdapter';
export * from './types';
