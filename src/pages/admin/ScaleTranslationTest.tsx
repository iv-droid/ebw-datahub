/**
 * Scale Translation Test Page
 * 
 * Visual validation of scale translation labels across 5 business types.
 * Accessible at /admin/scale-test
 */

import { ScaleTranslationTestRunner } from '@/components/dashboard/cfo-agent/__tests__';

export default function ScaleTranslationTestPage() {
  return (
    <div className="container py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Scale Translation Test Suite</h1>
        <p className="text-muted-foreground">
          Validates 5 business type scenarios for label + summary line consistency
        </p>
      </div>
      <ScaleTranslationTestRunner />
    </div>
  );
}
