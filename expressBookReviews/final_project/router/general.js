const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require('./auth_users.js').users;
const public_users = express.Router();
const axios = require('axios');


  
public_users.post("/register", (req, res) => {
    const { username, password } = req.body;
  
    // Validate presence
    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required" });
    }
  
    // Check if username exists in the shared users array
    const userExists = users.some(user => user.username === username);
    if (userExists) {
      return res.status(409).json({ message: "Username already exists" });
    }
  
    // Add user to shared users array
    users.push({ username, password });
    return res.status(201).json({ message: "User registered successfully" });
  });
  
// Get the book list available in the shop
public_users.get('/allbooks',function (req, res) {
  //Write your code here
  return res.status(300).json(JSON.stringify(books));
});

//Allbooks using Promises 
function getBooks() {
    return new Promise((resolve, reject) => {
      if (books) {
        resolve(books);
      } else {
        reject("No books found");
      }
    });
  }
  
  // Route using Promise with then/catch
  public_users.get('/', (req, res) => {
    getBooks()
      .then((booksData) => {
        res.status(200).json(booksData);
      })
      .catch((err) => {
        res.status(500).json({ message: "Error fetching books", error: err });
      });
  });
      
// Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
    const isbn = req.params.isbn;
  
    if (books[isbn]) {
      return res.status(200).json(books[isbn]);
    } else {
      return res.status(404).json({ message: "Book not found" });
    }
  });
  
  // Function to get book by ISBN, returns a Promise
function getBookByISBN(isbn) {
    return new Promise((resolve, reject) => {
      if (books[isbn]) {
        resolve(books[isbn]);
      } else {
        reject("Book not found");
      }
    });
  }
  
  public_users.get('/asyncisbn/:isbn', (req, res) => {
    const isbn = req.params.isbn;
  
    getBookByISBN(isbn)
      .then(book => {
        res.status(200).json(book);
      })
      .catch(error => {
        res.status(404).json({ message: error });
      });
  });
  
  

// Get book details based on author
public_users.get('/author/:author', function (req, res) {
    const author = req.params.author.toLowerCase();
    const matchingBooks = [];
  
    for (let key in books) {
      if (books[key].author.toLowerCase() === author) {
        matchingBooks.push({ isbn: key, ...books[key] });
      }
    }
  
    if (matchingBooks.length > 0) {
      return res.status(200).json(matchingBooks);
    } else {
      return res.status(404).json({ message: "No books found by this author" });
    }
  });
  

  // Function that returns a Promise to get books by author
function getBooksByAuthor(author) {
    return new Promise((resolve, reject) => {
      const authorLower = author.toLowerCase();
      const matchingBooks = [];
  
      for (let key in books) {
        if (books[key].author.toLowerCase() === authorLower) {
          matchingBooks.push({ isbn: key, ...books[key] });
        }
      }
  
      if (matchingBooks.length > 0) {
        resolve(matchingBooks);
      } else {
        reject("No books found by this author");
      }
    });
  }
  
  // Route using Promise callbacks
  public_users.get('/asyncauthor/:author', (req, res) => {
    const author = req.params.author;
  
    getBooksByAuthor(author)
      .then(books => {
        res.status(200).json(books);
      })
      .catch(err => {
        res.status(404).json({ message: err });
      });
  });
  

// Get all books based on title
public_users.get('/title/:title', function (req, res) {
    const title = req.params.title.toLowerCase();
    const matchingBooks = [];
  
    for (let key in books) {
      if (books[key].title.toLowerCase() === title) {
        matchingBooks.push({ isbn: key, ...books[key] });
      }
    }
  
    if (matchingBooks.length > 0) {
      return res.status(200).json(matchingBooks);
    } else {
      return res.status(404).json({ message: "No books found with this title" });
    }
  });
  
  // Function to get books by title, returns a Promise
function getBooksByTitle(title) {
    return new Promise((resolve, reject) => {
      const searchTitle = title.toLowerCase();
      const matchingBooks = [];
  
      for (let key in books) {
        if (books[key].title.toLowerCase() === searchTitle) {
          matchingBooks.push({ isbn: key, ...books[key] });
        }
      }
  
      if (matchingBooks.length > 0) {
        resolve(matchingBooks);
      } else {
        reject("No books found with this title");
      }
    });
  }
  
  // Route using Promise with then/catch
  public_users.get('/asynctitle/:title', (req, res) => {
    const title = req.params.title;
  
    getBooksByTitle(title)
      .then(matchingBooks => {
        res.status(200).json(matchingBooks);
      })
      .catch(error => {
        res.status(404).json({ message: error });
      });
  });
  

//  Get book review
public_users.get('/review/:isbn', function (req, res) {
    const isbn = req.params.isbn;
  
    if (books[isbn]) {
      return res.status(200).json({ reviews: books[isbn].reviews });
    } else {
      return res.status(404).json({ message: "Book not found" });
    }
  });
  
module.exports.general = public_users;
