import app from './app.js';
import { testDbConnection } from './config/connection.js';

const PORT = process.env.PORT || 3000;

/**
 * Modern Startup Sequence
 * Using Top-Level Await (available in ESNext)
 */
try {
    await testDbConnection();

    app.listen(PORT, () => {
        console.log(`[Server]: Ready and screaming at http://localhost:${PORT}`);
    });

} catch (error) {
    console.error('[Critical]: Startup failed!');
    console.error(error);
    process.exit(1); // Kill the process if we can't connect/start
}