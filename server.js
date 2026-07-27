import dns from "dns";

// Helps MongoDB Atlas SRV lookups on networks with broken default DNS
dns.setServers(["8.8.8.8", "1.1.1.1", "8.8.4.4"]);

import app from "./src/app.js";
import config from "./src/config/config.js";
import connectDatabase from "./src/config/database.js";
import { verifyEmailServer } from "./src/services/email.service.js";

async function bootstrap() {
  try {
    await connectDatabase();
    await verifyEmailServer();

    const server = app.listen(config.port, () => {
      console.log(`Server running on port ${config.port} [${config.env}]`);
    });

    const shutdown = (signal) => {
      console.log(`${signal} received. Shutting down...`);
      server.close(() => {
        process.exit(0);
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

bootstrap();
