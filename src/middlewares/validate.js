import { AppError } from '../utils/app-error.js';

// N'écrit jamais dans req.query (en lecture seule avec Express 5) : les données validées vont dans req.validated
export const validate = (schemas) => (req, _res, next) => {
  const details = [];
  const validated = {};

  for (const part of ['params', 'query', 'body']) {
    const schema = schemas[part];
    if (!schema) continue;
    const result = schema.safeParse(req[part]);
    if (result.success) {
      validated[part] = result.data;
    } else {
      details.push(...result.error.issues.map((i) => ({
        part,
        field: i.path.join('.'),
        message: i.message,
      })));
    }
  }

  if (details.length) return next(new AppError(400, 'Données invalides', details));
  req.validated = validated;
  next();
};