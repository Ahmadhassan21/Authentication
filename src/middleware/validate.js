import { AppError } from "../utils/AppError.js";

export function validate(schema) {
  return (req, _res, next) => {
    const parsed = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    if (!parsed.success) {
      const errors = parsed.error.issues.map((issue) => ({
        field: issue.path.filter((p) => p !== "body" && p !== "query" && p !== "params").join(".") || issue.path.join("."),
        message: issue.message,
      }));

      return next(new AppError("Validation failed", 422, errors));
    }

    if (parsed.data.body) req.body = parsed.data.body;
    if (parsed.data.query) req.query = parsed.data.query;
    if (parsed.data.params) req.params = parsed.data.params;

    next();
  };
}
