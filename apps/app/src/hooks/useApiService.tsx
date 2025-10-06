import { ApiService } from '../services/api.service.ts';

export const useApiService: () => ApiService = (): ApiService => new ApiService();
