const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// TEMP storage (no DB)
let users = [];

// test route
app.get("/", (req, res) => {
  res.send("Backend working");
});

// signup
app.post("/signup", (req, res) => {
  users.push(req.body);
  res.send("User registered");
});

// login
app.post("/login", (req, res) => {
  const user = users.find(u => u.email === req.body.email);

  if (!user) return res.send("User not found");

  if (user.password === req.body.password) {
    res.send("Login success");
  } else {
    res.send("Wrong password");
  }
});

// admin (see users)
app.get("/admin/users", (req, res) => {
  res.json(users);
});

app.listen(5000, () => console.log("Server running on 5000"));