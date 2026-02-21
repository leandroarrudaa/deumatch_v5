import { Job } from '../types';

export const generateTacticalMandateFromGemini = async (job: Partial<Job>): Promise<string> => {
  try {
    const response = await fetch('/api/generate-mandate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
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
