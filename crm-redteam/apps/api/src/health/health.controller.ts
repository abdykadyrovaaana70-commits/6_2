import { Controller, Get } from '@nestjs/common';
import { Public } from '../shared/auth.decorators';

@Controller({ path: 'health', version: '1' })
export class HealthController {
  @Public()
  @Get()
  health() {
    return { status: 'ok', service: 'redteam-crm-api', time: new Date().toISOString() };
  }
}
