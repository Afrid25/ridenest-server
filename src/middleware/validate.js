// Body ta schema diye check kore. Pass korle req.body ke clean version diye replace kori,
// tai schema te nei emon extra field (jemon role: "admin" onno jaygay) controller porjonto pouchay na.
export const validate = (schema) => (req, res, next) => {
  // parse fail korle ZodError throw hoy, errorHandler 400 banay.
  req.body = schema.parse(req.body);
  next();
};

// Express 5 e req.query read-only, tai clean query alada jaygay (req.validatedQuery) rakhi.
// "?maxPrice=" er khali value Number("") = 0 hoye jay, tai khali string ke "pathano hoy ni" dhori.
export const validateQuery = (schema) => (req, res, next) => {
  const sent = Object.entries(req.query).filter(([, value]) => value !== '');
  req.validatedQuery = schema.parse(Object.fromEntries(sent));
  next();
};
