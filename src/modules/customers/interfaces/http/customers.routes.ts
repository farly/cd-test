import { Router, type RequestHandler } from "express";

export function createCustomersRouter(listCustomersHandler: RequestHandler): Router {
  const router = Router();

  router.get("/", listCustomersHandler);

  return router;
}
