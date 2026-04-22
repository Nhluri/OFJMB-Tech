const express = require('express');
const bodyParser = require('body-parser');
const mysql = require('mysql2');
const cors = require('cors');
const nodemailer = require('nodemailer');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// ----------------- MySQL Connection -----------------
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'Whatsupg23@', 
  database: 'OFJM_db'
});

db.connect(err => {
  if (err) {
    console.error('Database connection failed:', err);
    return;
  }
  console.log('Connected to MySQL');
});

// ----------------- Nodemailer Setup -----------------
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'shilumaninhluri8@gmail.com',       // <-- replace with your Gmail
    pass: 'uymkgycmpzzwiumb'          // <-- replace with your 16-char app password
  }
});

// ----------------- Password Validation -----------------
function validatePassword(password) {
  // Minimum 8 characters, at least 1 uppercase, 1 lowercase, 1 number, 1 symbol
  const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;
  return regex.test(password);
}

// ----------------- SIGN UP -----------------
app.post('/signup', (req, res) => {
  const { fullname, email, password } = req.body;

  if (!validatePassword(password)) {
    return res.status(400).send(
      "Password must be 8+ chars, include uppercase, number, and symbol"
    );
  }

  const checkQuery = 'SELECT * FROM users WHERE email = ?';
  db.query(checkQuery, [email], (err, results) => {
    if (err) return res.status(500).send(err);

    if (results.length > 0) return res.status(400).send('Email already exists');

    const insertQuery = 'INSERT INTO users (fullname, email, password) VALUES (?, ?, ?)';
    db.query(insertQuery, [fullname, email, password], (err2) => {
      if (err2) return res.status(500).send(err2);

      // Send welcome email
      const mailOptions = {
        from: 'shilumaninhluri8@gmail.com',
        to: email,
        subject: 'Welcome to TechFix!',
        text: `Hi ${fullname},\n\nThanks for signing up at TechFix!`
      };

      transporter.sendMail(mailOptions, (error, info) => {
        if (error) console.log("Email error:", error);
        else console.log("Welcome email sent:", info.response);
      });

      res.send('Sign Up successful');
    });
  });
});

// ----------------- SIGN IN -----------------
app.post('/signin', (req, res) => {
  const { email, password } = req.body;

  const query = 'SELECT * FROM users WHERE email = ? AND password = ?';
  db.query(query, [email, password], (err, results) => {
    if (err) return res.status(500).send(err);

    if (results.length > 0) {
      res.send(`Welcome back, ${results[0].fullname}`);
    } else {
      res.status(400).send('Invalid email or password');
    }
  });
});



// ----------------- BOOK APPOINTMENT -----------------
app.post('/book', (req, res) => {
  const { fullname, email, service, date, notes } = req.body;

  const query = `
    INSERT INTO appointments (fullname, email, service, date, notes)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(query, [fullname, email, service, date, notes], (err) => {
    if (err) {
      console.log(err);
      return res.status(500).send("Error booking appointment");
    }

    // Send confirmation email
    const appointmentMailOptions = {
      from: 'shilumaninhluri8@gmail.com',
      to: email,
      subject: 'Appointment Confirmed',
      text: `Hi ${fullname},\nYour appointment for ${service} on ${date} is confirmed!`
    };

    transporter.sendMail(appointmentMailOptions, (error, info) => {
      if (error) console.log(error);
      else console.log("Appointment email sent:", info.response);
    });

    res.send("Appointment booked successfully");
  });
});

// ----------------- START SERVER -----------------
app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});