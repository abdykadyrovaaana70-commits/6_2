import { ArgumentsHost, BadRequestException, Catch, ExceptionFilter } from '@nestjs/common';
import { ZodError } from 'zod';

@Catch(ZodError)
export class ZodFilter implements ExceptionFilter {
  catch(error: ZodError, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse();
    const exception = new BadRequestException({ message: 'Validation failed', issues: error.issues });
    res.status(400).json(exception.getResponse());
  }
}
