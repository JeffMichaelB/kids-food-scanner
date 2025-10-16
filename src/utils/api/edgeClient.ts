import { supabase } from './supabaseClient';
import type {
  FetchAndScoreResponse,
  ExpertSummaryResponse,
  FindAlternativesResponse,
  SearchProductsResponse,
  AgeBand,
} from '../../types/products';

const EDGE_FUNCTIONS_URL = process.env.EXPO_PUBLIC_SUPABASE_URL?.replace('/rest/v1', '/functions/v1') || 'https://your-project.supabase.co/functions/v1';

class EdgeClient {
  private async makeRequest<T>(
    functionName: string,
    body: any,
    requiresAuth: boolean = true
  ): Promise<T> {
    const { data: { session } } = await supabase.auth.getSession();
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (requiresAuth && session?.access_token) {
      headers['Authorization'] = `Bearer ${session.access_token}`;
    }

    const response = await fetch(`${EDGE_FUNCTIONS_URL}/${functionName}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      if (response.status === 402) {
        // Payment required - quota exceeded
        const errorData = await response.json().catch(() => ({}));
        throw new QuotaExceededError(errorData.message || 'Daily scan limit reached');
      }
      
      const errorText = await response.text().catch(() => 'Unknown error');
      throw new Error(`Edge function ${functionName} failed: ${response.status} ${errorText}`);
    }

    return response.json();
  }

  async fetchAndScore(barcode: string, locale: string = 'en'): Promise<FetchAndScoreResponse> {
    return this.makeRequest<FetchAndScoreResponse>('fetch-and-score', {
      barcode,
      locale,
    });
  }

  async getExpertSummary(
    productId: string,
    ageBandKey: AgeBand,
    locale: string = 'en'
  ): Promise<ExpertSummaryResponse> {
    return this.makeRequest<ExpertSummaryResponse>('expert-summary', {
      product_id: productId,
      age_band_key: ageBandKey,
      locale,
    });
  }

  async findAlternatives(productId: string): Promise<FindAlternativesResponse> {
    return this.makeRequest<FindAlternativesResponse>('find-alternatives', {
      product_id: productId,
    });
  }

  async searchProducts(
    query: string,
    options: {
      category?: string;
      brand?: string;
      limit?: number;
      page?: number;
    } = {}
  ): Promise<SearchProductsResponse> {
    return this.makeRequest<SearchProductsResponse>('search-products', {
      query,
      ...options,
    });
  }

  async syncEntitlements(): Promise<void> {
    return this.makeRequest<void>('entitlements-sync', {});
  }
}

export class QuotaExceededError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'QuotaExceededError';
  }
}

export const edgeClient = new EdgeClient();
