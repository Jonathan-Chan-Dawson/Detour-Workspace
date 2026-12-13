module.exports = async function () {
  process.env.PORT = "4191";
  const server = require("../scripts/serve-preview.cjs");
  return () => {
    server.closeAllConnections();
    server.close();
  };
};
