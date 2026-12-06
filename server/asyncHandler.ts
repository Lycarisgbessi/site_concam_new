import type { NextFunction, Request, RequestHandler, Response } from 'express';

type AsyncHandler = (req: Request, res: Response, next: NextFunction) => unknown | Promise<unknown>;

// Express 4 ne transmet pas au gestionnaire d'erreurs les rejets des fonctions asynchrones.
export function ah(handler: AsyncHandler): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}
