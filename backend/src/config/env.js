/**
 * Validates required environment variables at startup.
 * If any required variable is missing the server will exit immediately
 * rather than fail silently later.
 */
const validateEnv = () => {
  const required = ['MONGO_URI', 'JWT_SECRET'];

  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    console.error(
      `[env] Missing required environment variables: ${missing.join(', ')}\n` +
        `Copy admin-backend/.env.example to admin-backend/.env and fill in the values.`
    );
    process.exit(1);
  }
};

module.exports = { validateEnv };
