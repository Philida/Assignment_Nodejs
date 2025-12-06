const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 8000;
const HOST_NAME = "localhost";

const itemsPath = path.join(__dirname, "html", "items.json");

let storedItem = [];

const requestHandler = function (req, res) {
  res.setHeader("Content-Type", "application/json");
  console.log(req.url);
  console.log(req.method);

  if (req.url === "/items" && req.method === "GET") {
    //READ
    // LOAD AND RETURN ITEMS
    getAllItems(req, res);
  } else if (req.url === "/items" && req.method === "POST") {
    // Create item
    addItem(req, res);
  } else if (req.url === "/items" && req.method === "PUT") {
    // Update update item
    updateItem(req, res);
  } else if (req.url === "/items" && req.method === "DELETE") {
    // Update update item
    deleteItem(req, res);
  }
};

function getAllItems(req, res) {
  fs.readFile(itemsPath, "utf8", (err, data) => {
    if (err) {
      console.error(err);
      res.writeHead(404);
      res.end("<h1>404</h1> An error occured");
    }

    res.end(data);
  });
}

function addItem(req, res) {
  const newItems = [];

  req.on("data", (chunk) => {
    newItems.push(chunk);
  });

  req.on("end", () => {
    const parsedItem = Buffer.concat(newItems).toString();
    const newItem = JSON.parse(parsedItem);

    //add the new book to the end of the existing books array
    fs.readFile(itemsPath, "utf8", (err, data) => {
      if (err) {
        console.log(err);
        res.writeHead(404);
        res.end("<h1>404</h1>An error occured");
      }

      const oldItems = JSON.parse(data);
      const allItems = [...oldItems, newItem];

      fs.writeFile(itemsPath, JSON.stringify(allItems), (err) => {
        if (err) {
          console.log(err);
          res.writeHead(500);
          res.end(
            JSON.stringify({
              message: "Internal Server Error. Could not save new Item.",
            })
          );
        }

        res.end(JSON.stringify(newItem));
      });
    });
  });
}

function updateItem(req, res) {
  const newItems = [];

  req.on("data", (chunk) => {
    newItems.push(chunk);
  });

  req.on("end", () => {
    const parsedItem = Buffer.concat(newItems).toString();
    const detailsToUpdate = JSON.parse(parsedItem);
    const itemId = detailsToUpdate.id;

    fs.readFile(itemsPath, "utf8", (err, items) => {
      if (err) {
        console.log(err);
        res.writeHead(404);
        res.end("<h1>404</h1>An error occured");
      }

      const itemsObj = JSON.parse(items);

      const itemIndex = itemsObj.findIndex((item) => item.id === itemId);

      if (itemIndex === -1) {
        res.writeHead(404);
        res.end("Item with the specified id not found!");
        return;
      }

      const updateItem = { ...itemsObj[itemIndex], ...detailsToUpdate };
      itemsObj[itemIndex] = updateItem;

      fs.writeFile(itemsPath, JSON.stringify(itemsObj), (err) => {
        if (err) {
          console.log(err);
          res.writeHead(500);
          res.end(
            JSON.stringify({
              message:
                "Internal Server Error. Could not save book to database.",
            })
          );
        }

        res.writeHead(200);
        res.end("Update successfull!");
      });
    });
  });
}

function deleteItem(req, res) {
  const newItems = [];

  req.on("data", (chunk) => {
    newItems.push(chunk);
  });

  req.on("end", () => {
    const parsedItem = Buffer.concat(newItems).toString();
    const detailsToUpdate = JSON.parse(parsedItem);
    const itemId = detailsToUpdate.id;

    fs.readFile(itemsPath, "utf8", (err, items) => {
      if (err) {
        console.log(err);
        res.writeHead(400);
        res.end("<h1>404</h1> An error occured");
      }

      const itemsObj = JSON.parse(items);

      const itemIndex = itemsObj.findIndex((item) => item.id === itemId);

      if (itemIndex === -1) {
        res.writeHead(404);
        res.end("<h1>404</h1> Item with the specified id not found!");
        return;
      }

      // DELETE FUNCTION
      itemsObj.splice(itemIndex, 1);

      fs.writeFile(itemsPath, JSON.stringify(itemsObj), (err) => {
        if (err) {
          console.log(err);
          res.writeHead(500);
          res.end(
            JSON.stringify({
              message: "Internal Server Error. Could not save new item.",
            })
          );
        }

        res.writeHead(200);
        res.end("Deletion successfull!");
      });
    });
  });
}

const server = http.createServer(requestHandler);

server.listen(PORT, HOST_NAME, () => {
  storedItem = JSON.parse(fs.readFileSync(itemsPath, "utf8"));
  console.log(`Server is listening on http://${HOST_NAME}:${PORT}`);
});