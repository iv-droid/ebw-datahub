/**
 * Deck Renderer Components
 * 
 * In-app pitch deck presentation system with fixed layouts
 * Includes DeckTheme for consistent styling across all slides
 */

export { DeckRenderer } from './DeckRenderer';
export { SlideTitle } from './SlideTitle';
export { SlideBullets } from './SlideBullets';
export { SlideMetrics } from './SlideMetrics';
export { SlideChart } from './SlideChart';
export { SlideTimeline } from './SlideTimeline';
export { SlideTeam } from './SlideTeam';
export { SlideAsk } from './SlideAsk';
export { SlideCover } from './SlideCover';
export { SlideThumbnail } from './SlideThumbnail';
export { SlideFooter } from './SlideFooter';
export { SpeakerNotesPanel, SpeakerNotesToggle } from './SpeakerNotesPanel';
export { SendToInvestorFlow } from './SendToInvestorFlow';
export { DeckTheme, getSlideWrapperClasses } from './DeckTheme';
export { polishDeck, getPolishSummary } from './deckPolisher';
export { downloadDeckAsPDF, exportDeckToPDF } from './pdfExport';
