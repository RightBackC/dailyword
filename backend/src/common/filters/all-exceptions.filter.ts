import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { ApiResponse } from '../interceptors/response-format.interceptor';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    const status = exception instanceof HttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    const message = exception instanceof HttpException
      ? exception.getResponse()
      : 'Internal server error';

    const apiResponse: ApiResponse = {
      success: false,
      error: status >= 500 ? '服务器内部错误' : '请求失败',
      message: typeof message === 'string' ? message : JSON.stringify(message),
      data: null
    };

    response.status(status).json(apiResponse);
  }
}
