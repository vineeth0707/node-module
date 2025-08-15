// Install dependencies first:
// npm install express express-session cookie-parser body-parser

const express = require('express');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;
let students = [];

app.use(bodyParser.json());
app.use(cookieParser());
app.use(session({
    secret: 'secret-key',
    resave: false,
    saveUninitialized: true
}));

app.post('/register', (req, res) => {
    const { rollNo, name, password } = req.body;
    if (students.find(s => s.rollNo === rollNo)) {
        return res.status(400).send({ message: 'Roll number already exists' });
    }
    students.push({ rollNo, name, password });
    res.send({ message: 'Student registered successfully' });
});

app.post('/login', (req, res) => {
    const { rollNo, password } = req.body;
    const student = students.find(s => s.rollNo === rollNo && s.password === password);
    if (!student) {
        return res.status(401).send({ message: 'Invalid credentials' });
    }
    req.session.student = { rollNo: student.rollNo, name: student.name };
    res.cookie('studentPortalAccess', student.rollNo, { maxAge: 3 * 60 * 1000 });
    res.send({ message: 'Login successful' });
});

app.get('/dashboard', (req, res) => {
    if (!req.session.student) {
        return res.status(403).send({ message: 'Please login first' });
    }
    res.send({
        message: `Welcome ${req.session.student.name}`,
        rollNo: req.session.student.rollNo
    });
});

app.post('/logout', (req, res) => {
    req.session.destroy(() => {
        res.clearCookie('studentPortalAccess');
        res.send({ message: 'Logged out successfully' });
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
