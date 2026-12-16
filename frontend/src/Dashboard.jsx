import { useState, useEffect } from "react";
import axios from "axios";
import "./Dashboard.css";

function Dashboard() {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    const token = localStorage.getItem("token");

    const [activeTab, setActiveTab] = useState("dashboard");
    const [courses, setCourses] = useState([]);
    const [myCourses, setMyCourses] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [mySubmissions, setMySubmissions] = useState([]);

    const [loading, setLoading] = useState(false);
    const [assignmentLoading, setAssignmentLoading] = useState(false);
    const [enrollingCourseId, setEnrollingCourseId] = useState(null);

    const [answerText, setAnswerText] = useState("");
    const [selectedAssignment, setSelectedAssignment] = useState("");

    const [lessons, setLessons] = useState([]);
    const [selectedLessonCourse, setSelectedLessonCourse] = useState(null);
    const [lessonLoading, setLessonLoading] = useState(false);
    const [completingLessonId, setCompletingLessonId] = useState(null);

    const [achievementLessons, setAchievementLessons] = useState([]);
    const [achievementLoading, setAchievementLoading] = useState(false);

    const authHeaders = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    // INITIAL DATA
    useEffect(() => {
        fetchCourses();
        fetchMyCourses();
        fetchAssignments();
    }, []);

    // FETCH SUBMISSIONS
    useEffect(() => {
        if (myCourses.length > 0) {
            fetchMySubmissions();
        } else {
            setMySubmissions([]);
        }
    }, [myCourses]);

    // FETCH ACHIEVEMENT LESSONS
    useEffect(() => {
        const fetchAchievementLessons = async () => {
            if (myCourses.length === 0) {
                setAchievementLessons([]);
                return;
            }

            try {
                setAchievementLoading(true);

                const responses = await Promise.all(
                    myCourses.map((enrollment) =>
                        axios.get(
                            `http://localhost:5000/api/lessons/course/${enrollment.course._id}`,
                            authHeaders
                        )
                    )
                );

                const allLessons = responses.flatMap(
                    (response) => response.data.lessons || []
                );

                setAchievementLessons(allLessons);

            } catch (error) {
                console.error("Achievement fetching failed:", error);
            } finally {
                setAchievementLoading(false);
            }
        };

        fetchAchievementLessons();
    }, [myCourses]);

    // FETCH AVAILABLE COURSES
    const fetchCourses = async () => {
        try {
            setLoading(true);

            const response = await axios.get(
                "http://localhost:5000/api/courses"
            );

            setCourses(
                Array.isArray(response.data)
                    ? response.data
                    : response.data.courses || []
            );

        } catch (error) {
            console.error("Course fetching failed:", error);
            alert("Unable to load courses");
        } finally {
            setLoading(false);
        }
    };

    // ENROLL COURSE - JWT AUTHENTICATION
    const handleEnroll = async (courseId) => {
        try {
            if (!user?.id || !token) {
                alert("Please login again");
                return;
            }

            setEnrollingCourseId(courseId);

            const response = await axios.post(
                "http://localhost:5000/api/enrollments",
                {
                    courseId: courseId
                },
                authHeaders
            );

            alert(response.data.message);

            await fetchMyCourses();

        } catch (error) {
            console.error(
                "Enrollment error:",
                error.response?.data || error
            );

            alert(
                error.response?.data?.message ||
                "Enrollment failed"
            );
        } finally {
            setEnrollingCourseId(null);
        }
    };

    // FETCH MY COURSES - JWT AUTHENTICATION
    const fetchMyCourses = async () => {
        try {
            const studentId = user?.id;

            if (!studentId || !token) {
                return;
            }

            const response = await axios.get(
                `http://localhost:5000/api/enrollments/${studentId}`,
                authHeaders
            );

            setMyCourses(response.data.enrollments || []);

        } catch (error) {
            console.error(
                "My courses fetching failed:",
                error.response?.data || error
            );
        }
    };

    // FETCH COURSE LESSONS
    const fetchCourseLessons = async (course) => {
        try {
            setSelectedLessonCourse(course);
            setLessons([]);
            setLessonLoading(true);
            setActiveTab("lessons");

            const response = await axios.get(
                `http://localhost:5000/api/lessons/course/${course._id}`,
                authHeaders
            );

            setLessons(response.data.lessons || []);

        } catch (error) {
            console.error("Lesson fetching failed:", error);

            alert(
                error.response?.data?.message ||
                "Unable to load lessons"
            );
        } finally {
            setLessonLoading(false);
        }
    };

    // COMPLETE LESSON
    const handleCompleteLesson = async (lessonId) => {
        try {
            setCompletingLessonId(lessonId);

            const response = await axios.put(
                `http://localhost:5000/api/lessons/complete/${lessonId}`,
                {},
                authHeaders
            );

            alert(
                `${response.data.message}\nCourse Progress: ${response.data.courseProgress}%`
            );

            if (selectedLessonCourse) {
                await fetchCourseLessons(selectedLessonCourse);
            }

            await fetchMyCourses();

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Unable to complete lesson"
            );
        } finally {
            setCompletingLessonId(null);
        }
    };

    // FETCH ASSIGNMENTS - JWT AUTHENTICATION
    const fetchAssignments = async () => {
        try {
            if (!token) {
                setAssignments([]);
                console.error("Assignment fetching failed: Login token not found");
                return;
            }

            setAssignmentLoading(true);

            const response = await axios.get(
                "http://localhost:5000/api/assignments",
                authHeaders
            );

            const assignmentData = Array.isArray(response.data)
                ? response.data
                : response.data.assignments || [];

            setAssignments(assignmentData);

        } catch (error) {
            console.error(
                "Assignment fetching failed:",
                error.response?.data || error
            );

            setAssignments([]);

            alert(
                error.response?.data?.message ||
                "Unable to load assignments. Please login again."
            );
        } finally {
            setAssignmentLoading(false);
        }
    };

    // ENROLLED COURSE IDS
    const enrolledCourseIds = myCourses.map(
        (enrollment) => String(enrollment.course?._id)
    );

    // AVAILABLE COURSES FILTER
    const availableCourses = courses.filter(
        (course) => !enrolledCourseIds.includes(String(course._id))
    );

    // FILTER ASSIGNMENTS
    const filteredAssignments = assignments.filter(
        (assignment) =>
            assignment.course &&
            enrolledCourseIds.includes(String(assignment.course._id))
    );

    // FETCH MY SUBMISSIONS
    const fetchMySubmissions = async () => {
        try {
            const studentId = user?.id;

            if (!studentId || !token) return;

            const response = await axios.get(
                `http://localhost:5000/api/submissions/${studentId}`,
                authHeaders
            );

            const allSubmissions = response.data.submissions || [];

            const filteredSubmissions = allSubmissions.filter(
                (submission) => {
                    const courseId = submission.assignment?.course;

                    return courseId &&
                        enrolledCourseIds.includes(String(courseId));
                }
            );

            setMySubmissions(filteredSubmissions);

        } catch (error) {
            console.error("Error fetching submissions:", error);

            alert(
                error.response?.data?.message ||
                "Unable to load submissions"
            );
        }
    };

    // DASHBOARD STATISTICS
    const totalCourses = myCourses.length;
    const totalAssignments = filteredAssignments.length;

    const completedAssignments = mySubmissions.filter(
        (submission) => submission.status === "graded"
    ).length;

    const averageMarks = completedAssignments > 0
        ? Math.round(
            mySubmissions
                .filter((submission) => submission.status === "graded")
                .reduce(
                    (total, submission) => total + submission.marks,
                    0
                ) / completedAssignments
        )
        : 0;

    const overallProgress = totalCourses > 0
        ? Math.round(
            myCourses.reduce(
                (total, enrollment) => total + enrollment.progress,
                0
            ) / totalCourses
        )
        : 0;

    // ACHIEVEMENT CALCULATIONS
    const completedLessonsCount = achievementLessons.filter(
        (lesson) => lesson.completed
    ).length;

    const hasCompletedCourse = myCourses.some(
        (enrollment) => enrollment.progress === 100
    );

    const hasGradedAssignment = mySubmissions.some(
        (submission) => submission.status === "graded"
    );

    const achievements = [
        {
            title: "First Enrollment",
            description: "Enrolled in your first course.",
            icon: "📚",
            unlocked: totalCourses >= 1
        },
        {
            title: "First Lesson Completed",
            description: "Successfully completed your first lesson.",
            icon: "🎯",
            unlocked: completedLessonsCount >= 1
        },
        {
            title: "Learning Enthusiast",
            description: "Completed 5 lessons.",
            icon: "🔥",
            unlocked: completedLessonsCount >= 5
        },
        {
            title: "Assignment Achiever",
            description: "Received your first assignment grade.",
            icon: "🏆",
            unlocked: hasGradedAssignment
        },
        {
            title: "Course Master",
            description: "Completed all lessons in a course.",
            icon: "🎓",
            unlocked: hasCompletedCourse
        }
    ];

    const unlockedAchievements = achievements.filter(
        (achievement) => achievement.unlocked
    ).length;

    // SUBMIT ASSIGNMENT
    const handleSubmitAssignment = async (assignmentId) => {
        try {
            if (!user?.id || !token) {
                alert("Please login again");
                return;
            }

            if (!answerText.trim()) {
                alert("Please enter your assignment answer");
                return;
            }

            const response = await axios.post(
                "http://localhost:5000/api/submissions",
                {
                    assignmentId: assignmentId,
                    answerText: answerText
                },
                authHeaders
            );

            alert(response.data.message);

            setAnswerText("");
            setSelectedAssignment("");

            await fetchMySubmissions();

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Assignment submission failed"
            );
        }
    };

    // LOGOUT
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.reload();
    };

    // NAVIGATION
    const navigationItems = [
        { id: "dashboard", icon: "▦", label: "Dashboard" },
        { id: "courses", icon: "▤", label: "Available Courses" },
        { id: "mycourses", icon: "▣", label: "My Courses" },
        { id: "progress", icon: "◷", label: "My Progress" },
        { id: "assignments", icon: "✎", label: "Assignments" },
        { id: "submissions", icon: "✓", label: "My Submissions" },
        { id: "achievements", icon: "★", label: "Achievements" }
    ];

    const changeTab = (tab) => {
        setActiveTab(tab);

        if (
            tab === "mycourses" ||
            tab === "progress" ||
            tab === "achievements"
        ) {
            fetchMyCourses();
        }

        if (tab === "assignments") {
            fetchMyCourses();
            fetchAssignments();
        }

        if (tab === "submissions") {
            fetchMySubmissions();
        }
    };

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
                        {user?.name?.charAt(0)?.toUpperCase() || "S"}
                    </div>

                    <div className="user-details">
                        <h3>{user?.name || "Student"}</h3>
                        <p>Student Account</p>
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
                            )?.label || "Lessons"}
                        </h2>

                        <p>Welcome back to your learning space.</p>
                    </div>

                    <div className="topbar-profile">
                        <div className="topbar-avatar">
                            {user?.name?.charAt(0)?.toUpperCase() || "S"}
                        </div>

                        <div>
                            <h4>{user?.name || "Student"}</h4>
                            <span>Student</span>
                        </div>
                    </div>
                </header>

                <div className="student-content">

                    {/* DASHBOARD */}
                    {activeTab === "dashboard" && (
                        <div className="courses-section">

                            <div className="welcome-panel">
                                <div>
                                    <span className="welcome-tag">
                                        STUDENT DASHBOARD
                                    </span>

                                    <h1>
                                        Hello, {user?.name}! 👋
                                    </h1>

                                    <p>
                                        Continue your learning journey and
                                        achieve your goals with EduConnect.
                                    </p>
                                </div>

                                <div className="welcome-illustration">
                                    🎓
                                </div>
                            </div>

                            <h2>Learning Overview</h2>

                            <div className="dashboard-cards">

                                <div className="dashboard-card">
                                    <span className="stat-icon">▣</span>
                                    <p>Enrolled Courses</p>
                                    <h2>{totalCourses}</h2>
                                </div>

                                <div className="dashboard-card">
                                    <span className="stat-icon">✎</span>
                                    <p>Total Assignments</p>
                                    <h2>{totalAssignments}</h2>
                                </div>

                                <div className="dashboard-card">
                                    <span className="stat-icon">✓</span>
                                    <p>Graded Assignments</p>
                                    <h2>{completedAssignments}</h2>
                                </div>

                                <div className="dashboard-card">
                                    <span className="stat-icon">★</span>
                                    <p>Average Marks</p>
                                    <h2>{averageMarks}/100</h2>
                                </div>

                            </div>

                            <div className="dashboard-card overall-progress-card">
                                <h3>Overall Learning Progress</h3>

                                <h2>{overallProgress}%</h2>

                                <div className="progress-bar">
                                    <div
                                        className="progress-fill"
                                        style={{
                                            width: `${overallProgress}%`
                                        }}
                                    ></div>
                                </div>

                                <p>
                                    Keep learning! Every lesson brings you
                                    closer to your goals.
                                </p>
                            </div>

                            <h2>Quick Access</h2>

                            <div className="dashboard-cards">

                                <div className="dashboard-card">
                                    <h3>Explore Courses</h3>
                                    <p>
                                        Discover new courses and develop
                                        your skills.
                                    </p>
                                    <button onClick={() => changeTab("courses")}>
                                        Explore Courses →
                                    </button>
                                </div>

                                <div className="dashboard-card">
                                    <h3>My Learning</h3>
                                    <p>
                                        Continue learning from your enrolled
                                        courses.
                                    </p>
                                    <button onClick={() => changeTab("mycourses")}>
                                        My Courses →
                                    </button>
                                </div>

                                <div className="dashboard-card">
                                    <h3>Assignments</h3>
                                    <p>
                                        Complete and submit your course
                                        assignments.
                                    </p>
                                    <button onClick={() => changeTab("assignments")}>
                                        View Assignments →
                                    </button>
                                </div>

                                <div className="dashboard-card">
                                    <h3>My Submissions</h3>
                                    <p>
                                        Check your assignment submissions
                                        and marks.
                                    </p>
                                    <button onClick={() => changeTab("submissions")}>
                                        View Submissions →
                                    </button>
                                </div>

                            </div>
                        </div>
                    )}

                    {/* AVAILABLE COURSES */}
                    {activeTab === "courses" && (
                        <div className="courses-section">

                            <h2>Explore Available Courses</h2>
                            <p>Choose a course and start learning today.</p>

                            {loading && <p>Loading courses...</p>}

                            {!loading && availableCourses.length === 0 && (
                                <p>
                                    No available courses. You may already be
                                    enrolled in all courses.
                                </p>
                            )}

                            <div className="dashboard-cards">

                                {availableCourses.map((course) => (
                                    <div
                                        className="dashboard-card"
                                        key={course._id}
                                    >
                                        <span className="course-label">
                                            {course.category}
                                        </span>

                                        <h3>{course.title}</h3>

                                        <p>Instructor: {course.instructor}</p>
                                        <p>Duration: {course.duration}</p>
                                        <p>Price: Rs. {course.price}</p>

                                        <button
                                            onClick={() => handleEnroll(course._id)}
                                            disabled={enrollingCourseId === course._id}
                                        >
                                            {enrollingCourseId === course._id
                                                ? "Enrolling..."
                                                : "Enroll Now →"}
                                        </button>
                                    </div>
                                ))}

                            </div>
                        </div>
                    )}

                    {/* MY COURSES */}
                    {activeTab === "mycourses" && (
                        <div className="courses-section">

                            <h2>My Enrolled Courses</h2>

                            {myCourses.length === 0 && (
                                <p>
                                    You have not enrolled in any courses yet.
                                </p>
                            )}

                            <div className="dashboard-cards">

                                {myCourses.map((enrollment) => (
                                    <div
                                        className="dashboard-card"
                                        key={enrollment._id}
                                    >
                                        <span className="course-label">
                                            MY LEARNING
                                        </span>

                                        <h3>{enrollment.course?.title}</h3>

                                        <p>
                                            Instructor: {enrollment.course?.instructor}
                                        </p>

                                        <p>
                                            Progress: {enrollment.progress}%
                                        </p>

                                        <p>Status: {enrollment.status}</p>

                                        <div className="progress-bar">
                                            <div
                                                className="progress-fill"
                                                style={{
                                                    width: `${enrollment.progress}%`
                                                }}
                                            ></div>
                                        </div>

                                        <button
                                            onClick={() =>
                                                fetchCourseLessons(enrollment.course)
                                            }
                                        >
                                            View Lessons →
                                        </button>
                                    </div>
                                ))}

                            </div>
                        </div>
                    )}

                    {/* MY PROGRESS */}
                    {activeTab === "progress" && (
                        <div className="courses-section">

                            <h2>My Learning Progress</h2>

                            {myCourses.length === 0 && (
                                <p>No enrolled courses found.</p>
                            )}

                            <div className="dashboard-cards">

                                {myCourses.map((enrollment) => (
                                    <div
                                        className="dashboard-card"
                                        key={enrollment._id}
                                    >
                                        <h3>{enrollment.course?.title}</h3>

                                        <h2>{enrollment.progress}%</h2>

                                        <div className="progress-bar">
                                            <div
                                                className="progress-fill"
                                                style={{
                                                    width: `${enrollment.progress}%`
                                                }}
                                            ></div>
                                        </div>

                                        <p>Status: {enrollment.status}</p>

                                        <button
                                            onClick={() =>
                                                fetchCourseLessons(enrollment.course)
                                            }
                                        >
                                            Continue Learning →
                                        </button>
                                    </div>
                                ))}

                            </div>
                        </div>
                    )}

                    {/* LESSONS */}
                    {activeTab === "lessons" && (
                        <div className="courses-section">

                            <button
                                className="back-button"
                                onClick={() => changeTab("mycourses")}
                            >
                                <span>←</span> Back to My Courses
                            </button>

                            <h2>
                                {selectedLessonCourse?.title} - Lessons
                            </h2>

                            {lessonLoading && <p>Loading lessons...</p>}

                            {!lessonLoading && lessons.length === 0 && (
                                <p>No lessons available for this course.</p>
                            )}

                            <div className="dashboard-cards">

                                {!lessonLoading && lessons.map((lesson) => (
                                    <div
                                        className="dashboard-card"
                                        key={lesson._id}
                                    >
                                        <span className="course-label">
                                            LESSON {lesson.order}
                                        </span>

                                        <h3>{lesson.title}</h3>
                                        <p>{lesson.description}</p>

                                        {lesson.completed ? (
                                            <button disabled>
                                                ✓ Completed
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() =>
                                                    handleCompleteLesson(lesson._id)
                                                }
                                                disabled={
                                                    completingLessonId === lesson._id
                                                }
                                            >
                                                {completingLessonId === lesson._id
                                                    ? "Updating..."
                                                    : "Complete Lesson"}
                                            </button>
                                        )}
                                    </div>
                                ))}

                            </div>
                        </div>
                    )}

                    {/* ASSIGNMENTS */}
                    {activeTab === "assignments" && (
                        <div className="courses-section">

                            <h2>My Course Assignments</h2>

                            {assignmentLoading && (
                                <p>Loading assignments...</p>
                            )}

                            {!assignmentLoading && myCourses.length === 0 && (
                                <p>
                                    Please enroll in a course to view assignments.
                                </p>
                            )}

                            {!assignmentLoading &&
                                myCourses.length > 0 &&
                                filteredAssignments.length === 0 && (
                                    <p>
                                        No assignments available for your
                                        enrolled courses.
                                    </p>
                                )}

                            <div className="dashboard-cards">

                                {!assignmentLoading &&
                                    filteredAssignments.map((assignment) => (
                                        <div
                                            className="dashboard-card"
                                            key={assignment._id}
                                        >
                                            <span className="course-label">
                                                ASSIGNMENT
                                            </span>

                                            <h3>{assignment.title}</h3>

                                            <p>
                                                Course: {assignment.course?.title}
                                            </p>

                                            <p>{assignment.description}</p>

                                            <p>
                                                Due Date: {
                                                    new Date(assignment.dueDate)
                                                        .toLocaleDateString("en-IN")
                                                }
                                            </p>

                                            <p>
                                                Total Marks: {assignment.totalMarks}
                                            </p>

                                            <hr />

                                            <h4>Submit Your Assignment</h4>

                                            <textarea
                                                placeholder="Enter your assignment answer here..."
                                                rows="5"
                                                value={
                                                    selectedAssignment === assignment._id
                                                        ? answerText
                                                        : ""
                                                }
                                                onChange={(e) => {
                                                    setSelectedAssignment(assignment._id);
                                                    setAnswerText(e.target.value);
                                                }}
                                            />

                                            <button
                                                onClick={() =>
                                                    handleSubmitAssignment(assignment._id)
                                                }
                                            >
                                                Submit Assignment →
                                            </button>
                                        </div>
                                    ))}

                            </div>
                        </div>
                    )}

                    {/* SUBMISSIONS */}
                    {activeTab === "submissions" && (
                        <div className="courses-section">

                            <h2>My Submitted Assignments</h2>

                            {mySubmissions.length === 0 && (
                                <p>
                                    You have not submitted any assignments yet.
                                </p>
                            )}

                            <div className="dashboard-cards">

                                {mySubmissions.map((submission) => (
                                    <div
                                        className="dashboard-card"
                                        key={submission._id}
                                    >
                                        <span className="course-label">
                                            SUBMISSION
                                        </span>

                                        <h3>
                                            {submission.assignment?.title || "Assignment"}
                                        </h3>

                                        <p>
                                            Submitted Date: {
                                                submission.submittedAt
                                                    ? new Date(submission.submittedAt)
                                                        .toLocaleDateString("en-IN")
                                                    : "Not available"
                                            }
                                        </p>

                                        <p>Answer: {submission.answerText}</p>
                                        <p>Status: {submission.status}</p>

                                        <h2>Marks: {submission.marks}</h2>
                                    </div>
                                ))}

                            </div>
                        </div>
                    )}

                    {/* ACHIEVEMENTS */}
                    {activeTab === "achievements" && (
                        <div className="courses-section">

                            <div className="welcome-panel">

                                <div>
                                    <span className="welcome-tag">
                                        YOUR MILESTONES
                                    </span>

                                    <h1>🏆 My Achievements</h1>

                                    <p>
                                        Every small step takes you closer to success!
                                    </p>
                                </div>

                                <div className="welcome-illustration">
                                    🏅
                                </div>
                            </div>

                            <div className="dashboard-card">

                                <h3>Achievement Progress</h3>

                                <h2>
                                    {unlockedAchievements} / {achievements.length}
                                </h2>

                                <div className="progress-bar">
                                    <div
                                        className="progress-fill"
                                        style={{
                                            width: `${
                                                (unlockedAchievements / achievements.length) * 100
                                            }%`
                                        }}
                                    ></div>
                                </div>

                                <p>Achievements unlocked</p>

                                <p>
                                    Completed Lessons: {completedLessonsCount}
                                </p>

                                {achievementLoading && (
                                    <p>Refreshing achievement data...</p>
                                )}
                            </div>

                            <div className="dashboard-cards">

                                {achievements.map((achievement, index) => (
                                    <div
                                        className="dashboard-card"
                                        key={index}
                                        style={{
                                            opacity: achievement.unlocked ? 1 : 0.55
                                        }}
                                    >
                                        <span className="stat-icon">
                                            {achievement.icon}
                                        </span>

                                        <h3>{achievement.title}</h3>
                                        <p>{achievement.description}</p>

                                        {achievement.unlocked ? (
                                            <p>✅ Unlocked</p>
                                        ) : (
                                            <p>🔒 Locked</p>
                                        )}
                                    </div>
                                ))}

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

export default Dashboard;