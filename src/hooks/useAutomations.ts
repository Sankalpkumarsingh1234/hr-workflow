import { useEffect, useState } from 'react';
import { fetchAutomations } from '@/api/workflowApi';
import type { AutomationAction } from '@/types/workflow';

export function useAutomations() {
  const [automations, setAutomations] = useState<AutomationAction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAutomations().then((data) => {
      setAutomations(data);
      setLoading(false);
    });
  }, []);

  return { automations, loading };
}
