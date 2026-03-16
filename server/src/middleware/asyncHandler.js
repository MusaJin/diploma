/**
 * Оборачивает async-обработчик маршрута: при выбросе ошибки или reject
 * передаёт её в next(), чтобы сервер не падал и сработал errorHandler.
 */
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
