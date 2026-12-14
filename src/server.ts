
import app from "@/app.js";
import ENV from "@/config/env.js";

const PORT = ENV.PORT;

const server = app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
});

// Server Error Handling
server.on("error", (error) => {
    console.error("❌ Server failed to start:", error);
    process.exit(1);
});
