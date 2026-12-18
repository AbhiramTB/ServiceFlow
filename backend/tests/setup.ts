import "reflect-metadata";

process.env.NODE_ENV ??= "test";
process.env.MONGODB_URI ??= "mongodb://127.0.0.1:27017/service_request_test";
process.env.JWT_SECRET ??= "test-jwt-secret-key-at-least-32-characters";
process.env.JWT_REFRESH_SECRET ??=
  "test-refresh-secret-key-at-least-32-characters";
