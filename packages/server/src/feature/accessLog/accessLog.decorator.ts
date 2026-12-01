import { SetMetadata } from '@nestjs/common';
import { Request } from 'express';

export const LOG_ACCESS_KEY = 'logAccess';

export interface LogAccessOptions {
    target?: (req: Request) => unknown;
}

export const LogAccess = (options: LogAccessOptions = {}) =>
    SetMetadata(LOG_ACCESS_KEY, options);
