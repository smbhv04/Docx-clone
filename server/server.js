const mongoose = require("mongoose");
const Document = require("./Documents");

mongoose.connect("mongodb://0.0.0.0:27017/docx-clone", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const defaultValue = "";

const io = require("socket.io")(5000, {
  cors: { origin: "http://localhost:5173/", methods: ["GET", "POST"] },
});

io.on("connection", (socket) => {
  socket.on("get-document", async (documentId) => {
    const document = await findOrCreateDocument(documentId);
    socket.join(documentId);
    socket.emit("load-document", document.data);

    socket.on("send-changes", (delta) => {
      socket.broadcast.to(documentId).emit("receive-changes", delta);
    });

    socket.on("save-document", async (data) => {
      await Document.findByIdAndUpdate(documentId, { data });
    });
  });
});

async function findOrCreateDocument(id) {
  if (id == null) return;

  let document = await Document.findById(id);
  if (document) return document;

  document = new Document({ _id: id, data: defaultValue });
  await document.save();
  return document;
}
