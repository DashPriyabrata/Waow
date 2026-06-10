import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { FastifyReply } from 'fastify';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<FastifyReply>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let code: string | number = 'INTERNAL_ERROR';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse: any = exception.getResponse();

      if (typeof exceptionResponse === 'object') {
        message = exceptionResponse.message || exception.message;
        code =
          exceptionResponse.code ||
          (status === 400 ? 'VALIDATION_ERR_UNKNOWN_FIELD' : `ERR_${status}`);

        // Custom handling for multiple validation errors from class-validator
        if (Array.isArray(exceptionResponse.message)) {
          message = exceptionResponse.message[0]; // Or return full array as string
          if (message.includes('should not exist')) {
            code = 'VALIDATION_ERR_UNKNOWN_FIELD';
          }
        }
      } else {
        message = exceptionResponse || exception.message;
      }
    } else {
      console.error(exception);
    }

    response.status(status).send({
      error: true,
      code,
      message,
      data: {},
    });
  }
}
