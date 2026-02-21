import { Job } from '../types';

export const generateTacticalMandateFromGemini = async (job: Partial<Job>, authToken?: string): Promise<string> => {
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (authToken) headers['Authorization'] = `Bearer ${authToken}`;
    const response = await fetch('/api/generate-mandate', {
      method: 'POST',
      headers,
      body: JSON.stringify({ jobData: job })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Server error:', data.error);
      return data.error || 'Erro ao gerar resumo tático. Tente novamente.';
    }

    return data.mandate;
  } catch (error) {
    console.error('Failed to call mandate API:', error);
    return 'Erro de conexão. Verifique sua conexão e tente novamente.';
  }
};
