'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import InteractiveWizard from '@/components/InteractiveWizard';

const WIZARD_STEPS = [{"title":"Upload JSON log file of the integration error","description":"Upload button and instructions to upload the file"},{"title":"Receive the error patch and explanation","description":"Generated patch report with details on the error and resolution"}];

const DISCLAIMER: string | undefined = undefined;

export default function WizardPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleComplete(answers: Record<string, string>) {
    setLoading(true);
    try {
      // Combine all answers into one query
      const combined = Object.entries(answers)
        .map(([, val]) => val)
        .filter(Boolean)
        .join('\n\n');

      router.push(`/dashboard/analysis?q=${encodeURIComponent(combined)}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen p-6 md:p-8" style={{ background: '#09090b' }}>
      <div className="max-w-4xl mx-auto">
        <InteractiveWizard
          steps={WIZARD_STEPS}
          onComplete={handleComplete}
          loading={loading}
          disclaimer={DISCLAIMER}
        />
      </div>
    </div>
  );
}
