import type {
  CreateSponsoredTransactionInput,
  CreateSponsoredTransactionReponse,
  ExecuteSponsoredTransactionInput,
  ExecuteSponsoredTransactionReponse
} from '@sui-homework/core';
import axios, { AxiosInstance } from "axios";

export class ApiService {
  protected apiService: AxiosInstance;

  constructor() {
    this.apiService = axios.create({
      // baseURL: import.meta.env.VITE_API_BASE_URL,
      timeout: 15000,
      withCredentials: true,
    });
  }

  createSponsoredTransaction(input: CreateSponsoredTransactionInput): Promise<CreateSponsoredTransactionReponse> {
    return this.apiService
      .post('/api/create-sponsored-transaction', input)
      .then(({ data }) => data);
  }

  executeSponsoredTransaction(input: ExecuteSponsoredTransactionInput): Promise<ExecuteSponsoredTransactionReponse> {
    return this.apiService
      .post('/api/execute-sponsored-transaction', input)
      .then(({ data }) => data);
  }
}
