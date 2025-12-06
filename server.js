const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 5000;
const HOST_NAME = "localHost";

const requestHandler = function (req, res) {
  console.log(req.url);
  if (req.url === "/" || req.url === "/index.html") {
    const htmlrender = path.join(__dirname, "html", "index.html");
    fs.readFile(htmlrender, (err, html) => {
      if (err) {
        console.error(Error);
        res.writeHead(500);
        res.end("<h1>500</h1> Server error");
      } else {
        res.writeHead(200);
        res.end(html);
      }
    });
  } else {
    console.error(Error);
    res.writeHead(404);
    res.end("<h1>404</h1>: Error loading HTML file");
  }
};

const server = http.createServer(requestHandler);

server.listen(PORT, HOST_NAME, () => {
  console.log(`server is running on http://${HOST_NAME}:${PORT}`);
});