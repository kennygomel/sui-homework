import { Body, Controller, Post } from '@nestjs/common';
import type {
  CreateSponsoredTransactionInput,
  CreateSponsoredTransactionReponse,
  ExecuteSponsoredTransactionInput,
  ExecuteSponsoredTransactionReponse
} from '@sui-homework/core';
import { Observable } from 'rxjs';
import { EnokiApiService } from './shared/enoki-api.service';

@Controller()
export class AppController {
  constructor(private readonly enokiApiService: EnokiApiService) {}

  @Post('create-sponsored-transaction')
  createSponsoredTransaction(
    @Body() input: CreateSponsoredTransactionInput
  ): Observable<CreateSponsoredTransactionReponse> {
    return this.enokiApiService.createSponsoredTransaction(input);
  }

  @Post('execute-sponsored-transaction')
  executeSponsoredTransaction(
    @Body() input: ExecuteSponsoredTransactionInput
  ): Observable<ExecuteSponsoredTransactionReponse> {
    return this.enokiApiService.executeSponsoredTransaction(input);
  }
}
