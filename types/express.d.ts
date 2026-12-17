export {};

declare global {
  namespace Express {
    interface Request {
      admin?: {
        id: string;
        role: "admin" | "superadmin";
      };
    }
  }
}