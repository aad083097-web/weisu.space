import { ExceptionFilter, Catch, ArgumentsHost, HttpException, Logger } from '@nestjs/common';
import { Request, Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    const message = typeof exceptionResponse === 'string'
      ? exceptionResponse
      : (exceptionResponse as any).message || 'Internal Server Error';

    this.logger.error(`${request.method} ${request.url} → ${status}`);

    response.status(status).json({
      success: false,
      message: Array.isArray(message) ? message[0] : message,
      errorCode: `ERR_${status}`,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}
