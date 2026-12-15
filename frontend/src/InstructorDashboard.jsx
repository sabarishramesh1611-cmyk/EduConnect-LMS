import { useState, useEffect } from "react";
import axios from "axios";
import "./Dashboard.css";

function InstructorDashboard() {
    const [submissions, setSubmissions] = useState([]);
    const [marks, setMarks] = useState({});
    const [loading, setLoading] = useState(false);

    const [courses, setCourses] = useState([]);
    const [coursesLoading, setCoursesLoading] = useState(false);

    const [selectedCourse, setSelectedCourse] = useState(null);
    const [lessonTitle, setLessonTitle] = useState("");
    const [lessonDescription, setLessonDescription] = useState("");
    const [lessonOrder, setLessonOrder] = useState("");
    const [lessonLoading, setLessonLoading] = useState(false);

    const [activeTab, setActiveTab] = useState("dashboard");

    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "null");

    const authHeaders = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    // Fetch Instructor Submissions
    const fetchSubmissions = async () => {
        try {
            setLoading(true);

            const response = await axios.get(
                "http://localhost:5000/api/submissions/instructor/all",
                authHeaders
            );

            setSubmissions(response.data.submissions || []);

        } catch (error) {
            console.error(error);
            alert(
                error.response?.data?.message ||
                "Unable to load student submissions"
            );
        } finally {
            setLoading(false);
        }
    };

    // Fetch Instructor Courses
    const fetchInstructorCourses = async () => {
        try {
            setCoursesLoading(true);

            const response = await axios.get(
                "http://localhost:5000/api/courses",
                authHeaders
            );

            const allCourses = Array.isArray(response.data)
                ? response.data
                : response.data.courses || [];

            const instructorCourses = allCourses.filter((course) =>
                String(course.instructorId?._id || course.instructorId) ===
                String(user?._id || user?.id)
            );

            setCourses(instructorCourses);

        } catch (error) {
            console.error(error);
            alert(
                error.response?.data?.message ||
                "Unable to load instructor courses"
            );
        } finally {
            setCoursesLoading(false);
        }
    };

    useEffect(() => {
        fetchSubmissions();
        fetchInstructorCourses();
    }, []);

    // Open Lesson Form
    const handleOpenLessonForm = (course) => {
        setSelectedCourse(course);
        setLessonTitle("");
        setLessonDescription("");
        setLessonOrder("");
    };

    // Create Lesson
    const handleCreateLesson = async (e) => {
        e.preventDefault();

        if (
            !lessonTitle.trim() ||
            !lessonDescription.trim() ||
            lessonOrder === ""
        ) {
            alert("Please fill all lesson details");
            return;
        }

        if (
            !Number.isInteger(Number(lessonOrder)) ||
            Number(lessonOrder) < 1
        ) {
            alert("Enter a valid lesson order");
            return;
        }

        try {
            setLessonLoading(true);

            const response = await axios.post(
                "http://localhost:5000/api/lessons",
                {
                    title: lessonTitle.trim(),
                    description: lessonDescription.trim(),
                    courseId: selectedCourse._id,
                    order: Number(lessonOrder)
                },
                authHeaders
            );

            alert(response.data.message);

            setSelectedCourse(null);
            setLessonTitle("");
            setLessonDescription("");
            setLessonOrder("");

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Unable to create lesson"
            );
        } finally {
            setLessonLoading(false);
        }
    };

    // Grade Assignment
    const handleGrade = async (submissionId, totalMarks) => {
        const enteredMarks = marks[submissionId];

        if (
            enteredMarks === undefined ||
            enteredMarks === "" ||
            !Number.isFinite(Number(enteredMarks))
        ) {
            alert("Please enter valid marks");
            return;
        }

        const numericMarks = Number(enteredMarks);

        if (numericMarks < 0 || numericMarks > totalMarks) {
            alert(`Enter marks between 0 and ${totalMarks}`);
            return;
        }

        try {
            const response = await axios.put(
                `http://localhost:5000/api/submissions/grade/${submissionId}`,
                { marks: numericMarks },
                authHeaders
            );

            alert(response.data.message);
            fetchSubmissions();

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Grading failed"
            );
        }
    };

    // Logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.reload();
    };

    // Navigation
    const navigationItems = [
        { id: "dashboard", icon: "▦", label: "Dashboard" },
        { id: "courses", icon: "▤", label: "My Courses" },
        { id: "submissions", icon: "✎", label: "Submissions" }
    ];

    const changeTab = (tab) => {
        setActiveTab(tab);

        if (tab === "courses") {
            fetchInstructorCourses();
        }

        if (tab === "submissions") {
            fetchSubmissions();
        }
    };

    const gradedCount = submissions.filter(
        (submission) => submission.status === "graded"
    ).length;

    const pendingCount = submissions.filter(
        (submission) => submission.status !== "graded"
    ).length;

    return (
        <div className="student-layout">

            {/* SIDEBAR */}

            <aside className="student-sidebar">

                <div className="sidebar-brand">
                    <div className="brand-icon">E</div>

                    <div>
                        <h2>EduConnect</h2>
                        <span>LEARNING PLATFORM</span>
                    </div>
                </div>

                <div className="sidebar-user">

                    <div className="user-avatar">
                        {user?.name?.charAt(0)?.toUpperCase() || "I"}
                    </div>

                    <div className="user-details">
                        <h3>{user?.name || "Instructor"}</h3>
                        <p>Instructor Account</p>
                    </div>

                </div>

                <div className="sidebar-menu-title">
                    MAIN MENU
                </div>

                <nav className="sidebar-nav">

                    {navigationItems.map((item) => (
                        <button
                            key={item.id}
                            className={`sidebar-link ${
                                activeTab === item.id ? "active" : ""
                            }`}
                            onClick={() => changeTab(item.id)}
                        >
                            <span className="sidebar-icon">
                                {item.icon}
                            </span>

                            <span>{item.label}</span>
                        </button>
                    ))}

                </nav>

                <div className="sidebar-bottom">

                    <button
                        className="sidebar-logout"
                        onClick={handleLogout}
                    >
                        <span>↪</span>
                        Logout
                    </button>

                </div>

            </aside>

            {/* MAIN CONTENT */}

            <main className="student-main">

                <header className="student-topbar">

                    <div>
                        <h2>
                            {navigationItems.find(
                                (item) => item.id === activeTab
                            )?.label}
                        </h2>

                        <p>Manage your courses and students.</p>
                    </div>

                    <div className="topbar-profile">

                        <div className="topbar-avatar">
                            {user?.name?.charAt(0)?.toUpperCase() || "I"}
                        </div>

                        <div>
                            <h4>{user?.name || "Instructor"}</h4>
                            <span>Instructor</span>
                        </div>

                    </div>

                </header>

                <div className="student-content">

                    {/* DASHBOARD OVERVIEW */}

                    {activeTab === "dashboard" && (

                        <div className="courses-section">

                            <div className="welcome-panel">

                                <div>

                                    <span className="welcome-tag">
                                        INSTRUCTOR DASHBOARD
                                    </span>

                                    <h1>
                                        Welcome, {user?.name}! 👋
                                    </h1>

                                    <p>
                                        Manage your courses, create lessons
                                        and evaluate student assignments.
                                    </p>

                                </div>

                                <div className="welcome-illustration">
                                    🎓
                                </div>

                            </div>

                            <h2>Teaching Overview</h2>

                            <div className="dashboard-cards">

                                <div className="dashboard-card">
                                    <span className="stat-icon">▣</span>
                                    <p>My Courses</p>
                                    <h2>{courses.length}</h2>
                                </div>

                                <div className="dashboard-card">
                                    <span className="stat-icon">✎</span>
                                    <p>Total Submissions</p>
                                    <h2>{submissions.length}</h2>
                                </div>

                                <div className="dashboard-card">
                                    <span className="stat-icon">◷</span>
                                    <p>Pending Evaluation</p>
                                    <h2>{pendingCount}</h2>
                                </div>

                                <div className="dashboard-card">
                                    <span className="stat-icon">✓</span>
                                    <p>Graded Assignments</p>
                                    <h2>{gradedCount}</h2>
                                </div>

                            </div>

                            <h2>Quick Access</h2>

                            <div className="dashboard-cards">

                                <div className="dashboard-card">

                                    <h3>My Courses</h3>

                                    <p>
                                        View your assigned courses and
                                        manage lessons.
                                    </p>

                                    <button
                                        onClick={() => changeTab("courses")}
                                    >
                                        View Courses →
                                    </button>

                                </div>

                                <div className="dashboard-card">

                                    <h3>Student Submissions</h3>

                                    <p>
                                        Review student answers and
                                        assign marks.
                                    </p>

                                    <button
                                        onClick={() => changeTab("submissions")}
                                    >
                                        View Submissions →
                                    </button>

                                </div>

                            </div>

                        </div>

                    )}

                    {/* MY COURSES */}

                    {activeTab === "courses" && (

                        <div className="courses-section">

                            <h2>My Assigned Courses</h2>

                            <p>
                                Manage your courses and create new lessons.
                            </p>

                            <button
                                onClick={fetchInstructorCourses}
                            >
                                ↻ Refresh Courses
                            </button>

                            {coursesLoading && (
                                <p>Loading courses...</p>
                            )}

                            {!coursesLoading && courses.length === 0 && (
                                <p>No courses assigned to you.</p>
                            )}

                            <div className="dashboard-cards">

                                {courses.map((course) => (

                                    <div
                                        className="dashboard-card"
                                        key={course._id}
                                    >

                                        <span className="course-label">
                                            INSTRUCTOR COURSE
                                        </span>

                                        <h3>{course.title}</h3>

                                        <p>
                                            Category: {course.category}
                                        </p>

                                        <p>
                                            Duration: {course.duration}
                                        </p>

                                        <p>
                                            Instructor: {course.instructor}
                                        </p>

                                        <button
                                            onClick={() =>
                                                handleOpenLessonForm(course)
                                            }
                                        >
                                            + Add Lesson
                                        </button>

                                    </div>

                                ))}

                            </div>

                            {/* ADD LESSON FORM */}

                            {selectedCourse && (

                                <div className="dashboard-card lesson-form-card">

                                    <h2>Add New Lesson</h2>

                                    <p>
                                        Course: {selectedCourse.title}
                                    </p>

                                    <form onSubmit={handleCreateLesson}>

                                        <label>Lesson Title</label>

                                        <input
                                            type="text"
                                            placeholder="Enter lesson title"
                                            value={lessonTitle}
                                            onChange={(e) =>
                                                setLessonTitle(e.target.value)
                                            }
                                            required
                                        />

                                        <label>Lesson Description</label>

                                        <textarea
                                            placeholder="Enter lesson description"
                                            rows="4"
                                            value={lessonDescription}
                                            onChange={(e) =>
                                                setLessonDescription(e.target.value)
                                            }
                                            required
                                        />

                                        <label>Lesson Order</label>

                                        <input
                                            type="number"
                                            min="1"
                                            placeholder="Example: 1"
                                            value={lessonOrder}
                                            onChange={(e) =>
                                                setLessonOrder(e.target.value)
                                            }
                                            required
                                        />

                                        <button
                                            type="submit"
                                            disabled={lessonLoading}
                                        >
                                            {lessonLoading
                                                ? "Saving..."
                                                : "Save Lesson"}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setSelectedCourse(null)
                                            }
                                        >
                                            Cancel
                                        </button>

                                    </form>

                                </div>

                            )}

                        </div>

                    )}

                    {/* STUDENT SUBMISSIONS */}

                    {activeTab === "submissions" && (

                        <div className="courses-section">

                            <h2>Student Assignment Submissions</h2>

                            <p>
                                Review answers and evaluate student performance.
                            </p>

                            <button onClick={fetchSubmissions}>
                                ↻ Refresh Submissions
                            </button>

                            {loading && (
                                <p>Loading student submissions...</p>
                            )}

                            {!loading && submissions.length === 0 && (
                                <p>No student submissions found.</p>
                            )}

                            <div className="dashboard-cards">

                                {submissions.map((submission) => {

                                    const totalMarks =
                                        submission.assignment?.totalMarks || 100;

                                    return (

                                        <div
                                            className="dashboard-card"
                                            key={submission._id}
                                        >

                                            <span className="course-label">
                                                STUDENT SUBMISSION
                                            </span>

                                            <h3>
                                                {submission.assignment?.title}
                                            </h3>

                                            <p>
                                                Student: {submission.student?.name}
                                            </p>

                                            <p>
                                                Email: {submission.student?.email}
                                            </p>

                                            <p>
                                                Submitted Date: {
                                                    new Date(
                                                        submission.submittedAt
                                                    ).toLocaleDateString("en-IN")
                                                }
                                            </p>

                                            <hr />

                                            <h4>Student Answer</h4>

                                            <p>{submission.answerText}</p>

                                            <hr />

                                            <p>
                                                Total Marks: {totalMarks}
                                            </p>

                                            <p>
                                                Current Marks: {submission.marks}
                                            </p>

                                            <p>
                                                Status: {submission.status}
                                            </p>

                                            {submission.status !== "graded" && (

                                                <div>

                                                    <label>Enter Marks:</label>

                                                    <input
                                                        type="number"
                                                        min="0"
                                                        max={totalMarks}
                                                        placeholder="Enter marks"
                                                        value={
                                                            marks[submission._id] ?? ""
                                                        }
                                                        onChange={(e) =>
                                                            setMarks({
                                                                ...marks,
                                                                [submission._id]:
                                                                    e.target.value
                                                            })
                                                        }
                                                    />

                                                    <button
                                                        onClick={() =>
                                                            handleGrade(
                                                                submission._id,
                                                                totalMarks
                                                            )
                                                        }
                                                    >
                                                        Grade Assignment
                                                    </button>

                                                </div>

                                            )}

                                            {submission.status === "graded" && (

                                                <p>
                                                    ✓ Assignment successfully graded.
                                                </p>

                                            )}

                                        </div>

                                    );

                                })}

                            </div>

                        </div>

                    )}

                </div>

                <footer className="student-footer">
                    © 2026 EduConnect LMS. All rights reserved.
                </footer>

            </main>

        </div>
    );
}

export default InstructorDashboard;