require("dotenv").config();
const app = require("./app");

const PORT = process.env.PORT || 3021;

require("./db")().then(() => app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
}));
