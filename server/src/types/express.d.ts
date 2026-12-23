import type { payloadType } from "./payload";

declare global {
  namespace Express {
    interface Request {
      user?: payloadType;
    }
  }
}
