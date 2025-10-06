import { Injectable } from '@nestjs/common';
import type {
  CreateSponsoredTransactionInput,
  CreateSponsoredTransactionReponse,
  ExecuteSponsoredTransactionInput,
  ExecuteSponsoredTransactionReponse,
} from '@sui-homework/core';
import axios, { AxiosInstance } from 'axios';
import { from, map, Observable } from 'rxjs';

const NETWORK = 'testnet';

@Injectable()
export class EnokiApiService {
  protected apiService: AxiosInstance;

  constructor() {
    this.apiService = axios.create({
      baseURL: process.env.ENOKI_API_BASE_URL,
      timeout: 15000,
      withCredentials: true,
      headers: {
        Authorization: `Bearer ${process.env.ENOKI_API_KEY}`,
      },
    });
  }

  createSponsoredTransaction(
    input: CreateSponsoredTransactionInput
  ): Observable<CreateSponsoredTransactionReponse> {
    return from(
      this.apiService.post(
        '/transaction-blocks/sponsor',
        {
          ...input,
          network: NETWORK,
        }
        // { headers: { 'zklogin-jwt': nonce } }
      )
    ).pipe(map(({ data }) => data.data));
  }

  executeSponsoredTransaction(
    input: ExecuteSponsoredTransactionInput
  ): Observable<ExecuteSponsoredTransactionReponse> {
    const { digest, signature } = input;

    return from(
      this.apiService.post(`/transaction-blocks/sponsor/${digest}`, {
        signature,
      })
    ).pipe(map(({ data }) => data.data));
  }
}
