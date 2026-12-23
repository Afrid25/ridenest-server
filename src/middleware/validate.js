// Body ta schema diye check kore. Pass korle req.body ke clean version diye replace kori,
// tai schema te nei emon extra field (jemon role: "admin" onno jaygay) controller porjonto pouchay na.
export const validate = (schema) => (req, res, next) => {
  // parse fail korle ZodError throw hoy, errorHandler 400 banay.
  req.body = schema.parse(req.body);
  next();
};
