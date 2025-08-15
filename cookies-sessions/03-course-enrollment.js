const express = require('express');
const session = require('express-session');
const cookieParser = require('cookie-parser');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cookieParser());
app.use(session({
    secret: 'secret-key',
    resave: false,
    saveUninitialized: true
}));

let students = [];
let availableCourses = ["Math", "Science", "History", "Computer Science"];

app.post('/register', (req, res) => {
    const { rollNo, name, password } = req.body;
    if (students.find(s => s.rollNo === rollNo)) {
        return res.send('❌ Roll number already exists');
    }
    students.push({ rollNo, name, password, enrolledCourses: [] });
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

app.get('/courses', (req, res) => {
    if (!req.session.student) {
        return res.send('🚫 Please login to view courses.');
    }
    res.send({ availableCourses });
});

app.post('/courses', (req, res) => {
    if (!req.session.student) {
        return res.send('🚫 Please login to enroll in a course.');
    }
    const { course } = req.body;
    const student = req.session.student;
    if (!availableCourses.includes(course)) {
        return res.send('❌ Invalid course selected.');
    }
    if (student.enrolledCourses.includes(course)) {
        return res.send('⚠ You are already enrolled in this course.');
    }
    student.enrolledCourses.push(course);
    students = students.map(s => s.rollNo === student.rollNo ? student : s);
    res.cookie('lastEnrolledCourse', course, { maxAge: 2 * 60 * 1000 });
    res.send(`✅ Enrolled in ${course} successfully!`);
});

app.post('/logout', (req, res) => {
    req.session.destroy(() => {
        res.clearCookie('studentPortalAccess');
        res.clearCookie('lastEnrolledCourse');
        res.send('👋 Logged out successfully');
    });
});

app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
