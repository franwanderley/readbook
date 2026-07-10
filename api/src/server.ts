import fastify, { FastifyRequest, FastifyReply, FastifyError } from "fastify";
import cors from "@fastify/cors";
import jwt from "@fastify/jwt";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import {
  serializerCompiler,
  validatorCompiler,
  jsonSchemaTransform,
  ZodTypeProvider,
} from "fastify-type-provider-zod";
import { config } from "./config/unifiedConfig.js";
import { authRoutes } from "./routes/authRoutes.js";
import { readingLogRoutes } from "./routes/readingLogRoutes.js";
import { bookRoutes } from "./routes/bookRoutes.js";

// Extensão de tipos para incluir o decorator de autenticação
declare module "fastify" {
  interface FastifyInstance {
    authenticate: (
      request: FastifyRequest,
      reply: FastifyReply,
    ) => Promise<void>;
  }
}

const server = fastify({
  logger: {
    transport:
      config.server.nodeEnv === "development"
        ? {
            target: "pino-pretty",
            options: {
              translateTime: "HH:MM:ss Z",
              ignore: "pid,hostname",
            },
          }
        : undefined,
  },
}).withTypeProvider<ZodTypeProvider>();

server.setValidatorCompiler(validatorCompiler);
server.setSerializerCompiler(serializerCompiler);

// Configuração do CORS
server.register(cors, {
  origin: "*", // Em produção, altere para o domínio do frontend Next.js
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
});

// Configuração do JWT
server.register(jwt, {
  secret: config.auth.jwtSecret,
});

// Decorator customizado para proteger rotas
server.decorate(
  "authenticate",
  async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      await request.jwtVerify();
    } catch (err) {
      console.error(err);
      return reply.status(401).send({
        success: false,
        error: "Unauthorized access token",
      });
    }
  },
);

// Configuração do Swagger (OpenAPI)
server.register(swagger, {
  openapi: {
    info: {
      title: "ReadBook API",
      description: "API REST do Skills Learning Tracker",
      version: "1.0.0",
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
  transform: jsonSchemaTransform,
});

// Interface de documentação do Swagger
server.register(swaggerUi, {
  routePrefix: "/docs",
  uiConfig: {
    docExpansion: "list",
    deepLinking: false,
  },
});

// Registro de rotas com prefixos
server.register(authRoutes, { prefix: "/auth" });
server.register(readingLogRoutes, { prefix: "/logs" });
server.register(bookRoutes, { prefix: "/books" });

// Tratamento global de erros
server.setErrorHandler((error: FastifyError, request, reply) => {
  server.log.error(error);

  const statusCode = error.statusCode || 500;
  return reply.status(statusCode).send({
    success: false,
    error: error.message || "Internal Server Error",
  });
});

// Inicialização do Servidor
if (process.env.NODE_ENV !== "production") {
  const start = async () => {
    try {
      await server.listen({ port: config.server.port, host: "0.0.0.0" });
      console.log(`[Server] Running at http://localhost:${config.server.port}`);
      console.log(
        `[Swagger Docs] Available at http://localhost:${config.server.port}/docs`,
      );
    } catch (err) {
      server.log.error(err);
      process.exit(1);
    }
  };
  
  start();
}

// Exportar handler para a Vercel
export default async (req: any, res: any) => {
  await server.ready();
  server.server.emit("request", req, res);
};
