export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status; // 404 = missing, 409 = conflict, 5xx = server problem, null = network
  }
}
