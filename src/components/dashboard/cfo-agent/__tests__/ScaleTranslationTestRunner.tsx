/**
 * Scale Translation Test Runner
 * 
 * Visual test runner for validating scale translation labels
 * across 5 business type scenarios.
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CheckCircle, XCircle, Play, RefreshCw } from 'lucide-react';
import { runScaleTranslationValidation, type ValidationResult } from './scaleTranslationValidation';

export function ScaleTranslationTestRunner() {
  const [results, setResults] = useState<ValidationResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [hasRun, setHasRun] = useState(false);

  const runTests = () => {
    setIsRunning(true);
    // Small delay to show loading state
    setTimeout(() => {
      const validationResults = runScaleTranslationValidation();
      setResults(validationResults);
      setIsRunning(false);
      setHasRun(true);
    }, 100);
  };

  // Auto-run on mount for convenience
  useEffect(() => {
    runTests();
  }, []);

  const passedCount = results.filter(r => r.passed).length;
  const totalCount = results.length;

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            Scale Translation Validation
            {hasRun && (
              <Badge variant={passedCount === totalCount ? 'default' : 'destructive'}>
                {passedCount}/{totalCount} Passed
              </Badge>
            )}
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Verifies labels + summary line consistency across UI, PDF, and Excel
          </p>
        </div>
        <Button 
          onClick={runTests} 
          disabled={isRunning}
          variant="outline"
          size="sm"
        >
          {isRunning ? (
            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Play className="h-4 w-4 mr-2" />
          )}
          {isRunning ? 'Running...' : 'Run Tests'}
        </Button>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          {results.map((result, index) => (
            <Card key={index} className={result.passed ? 'border-green-500/30' : 'border-red-500/30'}>
              <CardHeader className="py-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    {result.passed ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-500" />
                    )}
                    Test Case {index + 1}: {result.testCase}
                  </CardTitle>
                  <Badge variant={result.passed ? 'outline' : 'destructive'}>
                    {result.checks.filter(c => c.passed).length}/{result.checks.length}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="py-2">
                {/* Individual Checks */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-4">
                  {result.checks.map((check, checkIndex) => (
                    <div 
                      key={checkIndex}
                      className={`text-sm p-2 rounded ${
                        check.passed ? 'bg-green-500/10' : 'bg-red-500/10'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {check.passed ? (
                          <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-500 flex-shrink-0" />
                        )}
                        <span className="font-medium">{check.name}</span>
                      </div>
                      <p className="text-xs text-muted-foreground ml-6">{check.details}</p>
                    </div>
                  ))}
                </div>
                
                {/* Scale Translation Output */}
                <div className="mt-3">
                  <p className="text-xs font-medium text-muted-foreground mb-1">Scale Translation Output:</p>
                  <ScrollArea className="h-24 w-full rounded border p-2">
                    <pre className="text-xs whitespace-pre-wrap font-mono">
                      {result.scaleTranslation}
                    </pre>
                  </ScrollArea>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        
        {/* Summary */}
        {hasRun && (
          <div className="mt-6 p-4 rounded-lg bg-muted">
            <h4 className="font-semibold mb-2">Validation Summary</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Total Test Cases:</span>
                <span className="ml-2 font-medium">{totalCount}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Passed:</span>
                <span className="ml-2 font-medium text-green-600">{passedCount}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Failed:</span>
                <span className="ml-2 font-medium text-red-600">{totalCount - passedCount}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Status:</span>
                <Badge className="ml-2" variant={passedCount === totalCount ? 'default' : 'destructive'}>
                  {passedCount === totalCount ? '✅ All Passed' : '❌ Has Failures'}
                </Badge>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
