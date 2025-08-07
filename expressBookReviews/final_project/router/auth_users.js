const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

const secretKey = "Abcd124679wdmXc"; 
let users = [];

const isValid = (username) => {
    return users.some(user => user.username === username);
  }

  const authenticatedUser = (username, password) => {
    return users.some(user => user.username === username && user.password === password);
  }
  
//only registered users can login
regd_users.post("/login", (req, res) => {
    const { username, password } = req.body;
  
    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required" });
    }
  
    if (!authenticatedUser(username, password)) {
      return res.status(401).json({ message: "Invalid username or password" });
    }
  
    const token = jwt.sign({ username }, secretKey, { expiresIn: '1h' });
  
    // Store token in session here:
    req.session.authorization = {
      accessToken: token
    };
  
    return res.status(200).json({ message: "Login successful", token });
  });
  
    
// Add a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
    console.log("Authorization header:", req.headers.authorization);
    const review = req.query.review;
    if (!review) return res.status(400).json({ message: "Review is required" });
  
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: "Authorization header missing" });
  
    const token = authHeader.split(' ')[1];
    let username;
    try {
      const decoded = jwt.verify(token, secretKey);
      username = decoded.username;
    } catch(err) {
      console.log("JWT verify error:", err.message);
      return res.status(403).json({ message: "Invalid or expired token" });
    }
  
    const isbn = req.params.isbn;
    if (!books[isbn]) return res.status(404).json({ message: "Book not found" });
  
    books[isbn].reviews = books[isbn].reviews || {};
    books[isbn].reviews[username] = review;
  
    return res.status(200).json({
      message: "Review added/updated successfully",
      reviews: books[isbn].reviews
    });
  });
  
regd_users.delete("/auth/review/:isbn",(req,res)=>{
    const username = req.user.username;  // From token/session middleware
    const isbn = req.params.isbn;
  
    if (!books[isbn]) {
      return res.status(404).json({ message: "Book not found" });
    }
  
    const reviews = books[isbn].reviews;
  
    if (!reviews || Object.keys(reviews).length === 0) {
      return res.status(404).json({ message: "No reviews found for this book" });
    }
  
    if (!reviews[username]) {
      return res.status(404).json({ message: "No review found from this user to delete" });
    }
  
    // Delete the user's review
    delete reviews[username];
  
    return res.status(200).json({ message: "Review deleted successfully", reviews });
  
})
  
module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
