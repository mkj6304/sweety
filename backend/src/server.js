
require("dotenv").config();

const app = require("./app");

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
    console.log(`Sweety API running on port ${PORT}`);
});

// Handle unexpected server errors.
server.on("error", (error) => {
    console.error("Server startup error:", error.message);
    process.exit(1);
});
