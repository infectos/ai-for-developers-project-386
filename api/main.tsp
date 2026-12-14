import "@typespec/http";
import "@typespec/openapi";

using TypeSpec.Http;
using TypeSpec.OpenAPI;

@service(#{ title: "Calendar API" })
namespace Calendar;

/** Текущее состояние сервиса. */
model HealthResponse {
  status: "ok";
}

/** Проверяет доступность сервиса. */
@route("/api/health")
@get
@operationId("getHealth")
@tag("Health")
op getHealth(): HealthResponse;
