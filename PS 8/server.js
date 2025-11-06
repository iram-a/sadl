const express = require("express");
const app = express();
const port = 3000;

app.use(express.json());
app.use(express.static(__dirname)); // serve index.html

// Backend validation and response
app.post("/submit-feedback", (req, res) => {
  const { name, email, message } = req.body;

  if (!name || name.length < 3) {
    return res.status(400).json({ error: "Name must be at least 3 characters." });
  }
  const emailPattern = /^[^ ]+@[^ ]+\.[a-z]{2,3}$/;
  if (!emailPattern.test(email)) {
    return res.status(400).json({ error: "Invalid email format." });
  }
  if (!message || message.length < 10) {
    return res.status(400).json({ error: "Message must be at least 10 characters." });
  }

  // Simulate saving feedback
  console.log("Feedback received:", { name, email, message });
  res.json({ message: "Thank you for your feedback!" });
});

app.listen(port, () => console.log(`Server running at http://localhost:${port}`));
