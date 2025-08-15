const express = require('express');
const session = require('express-session');
const cookieParser = require('cookie-parser');

const app = express();
const PORT = 3000;
let students = [];

app.use(express.json());
app.use(cookieParser());
app.use(session({
    secret: 'secret-key',
    resave: false,
    saveUninitialized: true
}));

app.post('/register', (req, res) => {
    const { rollNo, name, password } = req.body;
    if (students.find(s => s.rollNo === rollNo)) {
        return res.send('❌ Roll number already exists');
    }
    students.push({ rollNo, name, password });
    res.send('✅ Student registered');
});

app.post('/login', (req, res) => {
    const { rollNo, password } = req.body;
    const student = students.find(s => s.rollNo === rollNo && s.password === password);
    if (!student) return res.send('❌ Invalid credentials');
    req.session.student = student;
    res.cookie('studentPortalAccess', rollNo, { maxAge: 3 * 60 * 1000 });
    res.send('✅ Login successful');
});

app.get('/result', (req, res) => {
    if (!req.session.student) {
        return res.send('🚫 Access denied: Please login to view results.');
    }
    res.send(`📄 Hi ${req.session.student.name}, your results are available!`);
});

app.post('/logout', (req, res) => {
    req.session.destroy(() => {
        res.clearCookie('studentPortalAccess');
        res.send('👋 Logged out successfully');
    });
});

app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
