import { Module } from '@nestjs/common';
import { EnokiApiService } from './shared/enoki-api.service';
import { AppController } from './app.controller';

@Module({
  imports: [],
  controllers: [AppController],
  providers: [EnokiApiService],
})
export class AppModule {}
