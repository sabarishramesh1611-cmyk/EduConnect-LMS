import { useEffect, useState } from "react";
import axios from "axios";
import "./AdminDashboard.css";
import { API_URL } from "./config";

function AdminDashboard() {
    const [users, setUsers] = useState([]);
    const [courses, setCourses] = useState([]);

    const [stats, setStats] = useState({
        totalStudents: 0,
        totalInstructors: 0,
        totalAdmins: 0,
        totalCourses: 0,
        totalEnrollments: 0,
        totalSubmissions: 0
    });

    const [activeTab, setActiveTab] = useState("Dashboard");
    const [loading, setLoading] = useState(true);

    const [searchTerm, setSearchTerm] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");
    const [courseSearch, setCourseSearch] = useState("");

    const [selectedUser, setSelectedUser] = useState(null);
    const [selectedCourse, setSelectedCourse] = useState(null);

    // Edit User States
    const [editingUser, setEditingUser] = useState(false);
    const [editForm, setEditForm] = useState({
        name: "",
        email: "",
        role: "student"
    });
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    // Edit Course States
    const [editingCourse, setEditingCourse] = useState(false);
    const [courseForm, setCourseForm] = useState({
        title: "",
        description: "",
        instructor: "",
        category: "",
        duration: "",
        price: 0
    });
    const [courseSaving, setCourseSaving] = useState(false);
    const [deletingCourse, setDeletingCourse] = useState(false);

    const token = localStorage.getItem("token");

    const headers = {
        Authorization: `Bearer ${token}`
    };

    // Fetch Admin Data
    const fetchData = async () => {
        try {
            setLoading(true);

            const [usersResponse, coursesResponse, statsResponse] =
                await Promise.all([
                    axios.get(`${API_URL}/api/admin/users`, {
                        headers
                    }),
                    axios.get(`${API_URL}/api/courses`, {
                        headers
                    }),
                    axios.get(`${API_URL}/api/admin/stats`, {
                        headers
                    })
                ]);

            setUsers(
                Array.isArray(usersResponse.data)
                    ? usersResponse.data
                    : usersResponse.data.users || []
            );

            setCourses(
                Array.isArray(coursesResponse.data)
                    ? coursesResponse.data
                    : coursesResponse.data.courses || []
            );

            setStats(statsResponse.data.stats || {});

        } catch (error) {
            console.error("Admin Dashboard Error:", error);

            if (
                error.response?.status === 401 ||
                error.response?.status === 403
            ) {
                alert("Session expired or unauthorized access.");
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.reload();
    };

    // Search and Role Filter - Users
    const filteredUsers = users.filter((user) => {
        const matchesSearch =
            user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesRole =
            roleFilter === "all" || user.role === roleFilter;

        return matchesSearch && matchesRole;
    });

    // Search Courses
    const filteredCourses = courses.filter((course) => {
        const search = courseSearch.toLowerCase();

        return (
            course.title?.toLowerCase().includes(search) ||
            course.instructor?.toLowerCase().includes(search) ||
            course.category?.toLowerCase().includes(search)
        );
    });

    // =========================
    // USER MANAGEMENT
    // =========================

    const handleEditClick = () => {
        setEditForm({
            name: selectedUser.name || "",
            email: selectedUser.email || "",
            role: selectedUser.role || "student"
        });

        setEditingUser(true);
    };

    const handleEditChange = (e) => {
        setEditForm({
            ...editForm,
            [e.target.name]: e.target.value
        });
    };

    // Update User
    const handleUpdateUser = async (e) => {
        e.preventDefault();

        if (!editForm.name.trim() || !editForm.email.trim()) {
            alert("Please fill all required fields.");
            return;
        }

        try {
            setSaving(true);

            const response = await axios.put(
                `${API_URL}/api/admin/users/${selectedUser._id}`,
                {
                    name: editForm.name.trim(),
                    email: editForm.email.trim(),
                    role: editForm.role
                },
                { headers }
            );

            const updatedUser = response.data.user;

            setUsers((prevUsers) =>
                prevUsers.map((user) =>
                    user._id === updatedUser._id
                        ? { ...user, ...updatedUser }
                        : user
                )
            );

            setSelectedUser((prev) => ({
                ...prev,
                ...updatedUser
            }));

            setEditingUser(false);

            const statsResponse = await axios.get(
                `${API_URL}/api/admin/stats`,
                { headers }
            );

            setStats(statsResponse.data.stats || {});

            alert("User updated successfully!");

        } catch (error) {
            console.error("Update User Error:", error);

            alert(
                error.response?.data?.message ||
                "Unable to update user."
            );
        } finally {
            setSaving(false);
        }
    };

    // Delete User
    const handleDeleteUser = async () => {
        if (!selectedUser || selectedUser.role === "admin") {
            return;
        }

        const confirmDelete = window.confirm(
            `Are you sure you want to delete ${selectedUser.name}? This action cannot be undone.`
        );

        if (!confirmDelete) return;

        try {
            setDeleting(true);

            const response = await axios.delete(
                `${API_URL}/api/admin/users/${selectedUser._id}`,
                { headers }
            );

            setUsers((prevUsers) =>
                prevUsers.filter(
                    (user) => user._id !== selectedUser._id
                )
            );

            setSelectedUser(null);
            setEditingUser(false);

            alert(response.data.message || "User deleted successfully!");

            await fetchData();

        } catch (error) {
            console.error("Delete User Error:", error);

            alert(
                error.response?.data?.message ||
                "Unable to delete user."
            );
        } finally {
            setDeleting(false);
        }
    };

    // =========================
    // COURSE MANAGEMENT
    // =========================

    // Open Course Edit Form
    const handleCourseEditClick = () => {
        setCourseForm({
            title: selectedCourse.title || "",
            description: selectedCourse.description || "",
            instructor: selectedCourse.instructor || "",
            category: selectedCourse.category || "",
            duration: selectedCourse.duration || "",
            price: selectedCourse.price ?? 0
        });

        setEditingCourse(true);
    };

    // Handle Course Form Changes
    const handleCourseChange = (e) => {
        setCourseForm({
            ...courseForm,
            [e.target.name]: e.target.value
        });
    };

    // Update Course
    const handleUpdateCourse = async (e) => {
        e.preventDefault();

        if (
            !courseForm.title.trim() ||
            !courseForm.instructor.trim() ||
            !courseForm.category.trim() ||
            !courseForm.duration.trim()
        ) {
            alert("Please fill all required fields.");
            return;
        }

        if (Number(courseForm.price) < 0) {
            alert("Price cannot be negative.");
            return;
        }

        try {
            setCourseSaving(true);

            const response = await axios.put(
                `${API_URL}/api/courses/${selectedCourse._id}`,
                {
                    title: courseForm.title.trim(),
                    description: courseForm.description.trim(),
                    instructor: courseForm.instructor.trim(),
                    category: courseForm.category.trim(),
                    duration: courseForm.duration.trim(),
                    price: Number(courseForm.price)
                },
                { headers }
            );

            const updatedCourse = response.data.course;

            setCourses((prevCourses) =>
                prevCourses.map((course) =>
                    course._id === updatedCourse._id
                        ? { ...course, ...updatedCourse }
                        : course
                )
            );

            setSelectedCourse(updatedCourse);
            setEditingCourse(false);

            const statsResponse = await axios.get(
                `${API_URL}/api/admin/stats`,
                { headers }
            );

            setStats(statsResponse.data.stats || {});

            alert("Course updated successfully!");

        } catch (error) {
            console.error("Update Course Error:", error);

            alert(
                error.response?.data?.message ||
                "Unable to update course."
            );
        } finally {
            setCourseSaving(false);
        }
    };

    // Delete Course
    const handleDeleteCourse = async () => {
        if (!selectedCourse) return;

        const confirmDelete = window.confirm(
            `Are you sure you want to delete "${selectedCourse.title}"? This action cannot be undone.`
        );

        if (!confirmDelete) return;

        try {
            setDeletingCourse(true);

            const response = await axios.delete(
                `${API_URL}/api/courses/${selectedCourse._id}`,
                { headers }
            );

            setCourses((prevCourses) =>
                prevCourses.filter(
                    (course) => course._id !== selectedCourse._id
                )
            );

            setSelectedCourse(null);
            setEditingCourse(false);

            alert(response.data.message || "Course deleted successfully!");

            await fetchData();

        } catch (error) {
            console.error("Delete Course Error:", error);

            alert(
                error.response?.data?.message ||
                "Unable to delete course."
            );
        } finally {
            setDeletingCourse(false);
        }
    };

    return (
        <div className="admin-dashboard">

            {/* SIDEBAR */}
            <aside className="admin-sidebar">

                <h2>EduConnect</h2>
                <p>ADMIN PANEL</p>

                <nav>

                    <button
                        className={activeTab === "Dashboard" ? "active" : ""}
                        onClick={() => setActiveTab("Dashboard")}
                    >
                        📊 Dashboard
                    </button>

                    <button
                        className={activeTab === "Users" ? "active" : ""}
                        onClick={() => setActiveTab("Users")}
                    >
                        👥 Users
                    </button>

                    <button
                        className={activeTab === "Courses" ? "active" : ""}
                        onClick={() => setActiveTab("Courses")}
                    >
                        📚 Courses
                    </button>

                </nav>

                <button className="admin-logout" onClick={handleLogout}>
                    🚪 Logout
                </button>

            </aside>

            {/* MAIN CONTENT */}
            <main className="admin-main">

                <header className="admin-header">

                    <div>
                        <h1>{activeTab}</h1>
                        <p>Welcome to EduConnect Admin Dashboard</p>
                    </div>

                    <span className="admin-profile">
                        👤 Administrator
                    </span>

                </header>

                {loading ? (

                    <h3>Loading dashboard...</h3>

                ) : (

                    <>

                        {/* DASHBOARD TAB */}
                        {activeTab === "Dashboard" && (

                            <section>

                                <div className="admin-stats-grid">

                                    <div className="admin-stat-card">
                                        <h3>Total Students</h3>
                                        <h2>{stats.totalStudents || 0}</h2>
                                    </div>

                                    <div className="admin-stat-card">
                                        <h3>Total Instructors</h3>
                                        <h2>{stats.totalInstructors || 0}</h2>
                                    </div>

                                    <div className="admin-stat-card">
                                        <h3>Total Admins</h3>
                                        <h2>{stats.totalAdmins || 0}</h2>
                                    </div>

                                    <div className="admin-stat-card">
                                        <h3>Total Courses</h3>
                                        <h2>{stats.totalCourses || 0}</h2>
                                    </div>

                                    <div className="admin-stat-card">
                                        <h3>Total Enrollments</h3>
                                        <h2>{stats.totalEnrollments || 0}</h2>
                                    </div>

                                    <div className="admin-stat-card">
                                        <h3>Total Submissions</h3>
                                        <h2>{stats.totalSubmissions || 0}</h2>
                                    </div>

                                </div>

                                {/* RECENT USERS */}
                                <div className="admin-table-container">

                                    <h2>Recent Users</h2>

                                    <table className="admin-table">

                                        <thead>
                                            <tr>
                                                <th>Name</th>
                                                <th>Email</th>
                                                <th>Role</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>

                                        <tbody>

                                            {users.slice(0, 5).map((user) => (

                                                <tr key={user._id}>

                                                    <td>{user.name}</td>
                                                    <td>{user.email}</td>

                                                    <td>
                                                        <span className={`role-badge ${user.role}`}>
                                                            {user.role}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <button
                                                            className="view-details-btn"
                                                            onClick={() => {
                                                                setSelectedUser(user);
                                                                setEditingUser(false);
                                                            }}
                                                        >
                                                            View Details
                                                        </button>
                                                    </td>

                                                </tr>

                                            ))}

                                            {users.length === 0 && (
                                                <tr>
                                                    <td colSpan="4">
                                                        No users found
                                                    </td>
                                                </tr>
                                            )}

                                        </tbody>

                                    </table>

                                </div>

                            </section>

                        )}

                        {/* USERS TAB */}
                        {activeTab === "Users" && (

                            <section className="admin-table-container">

                                <h2>Manage Users</h2>

                                <div className="admin-user-controls">

                                    <input
                                        type="text"
                                        placeholder="Search by name or email..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />

                                    <select
                                        value={roleFilter}
                                        onChange={(e) => setRoleFilter(e.target.value)}
                                    >
                                        <option value="all">All Roles</option>
                                        <option value="student">Student</option>
                                        <option value="instructor">Instructor</option>
                                        <option value="admin">Admin</option>
                                    </select>

                                </div>

                                <table className="admin-table">

                                    <thead>
                                        <tr>
                                            <th>Name</th>
                                            <th>Email</th>
                                            <th>Role</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>

                                    <tbody>

                                        {filteredUsers.map((user) => (

                                            <tr key={user._id}>

                                                <td>{user.name}</td>
                                                <td>{user.email}</td>

                                                <td>
                                                    <span className={`role-badge ${user.role}`}>
                                                        {user.role}
                                                    </span>
                                                </td>

                                                <td>
                                                    <button
                                                        className="view-details-btn"
                                                        onClick={() => {
                                                            setSelectedUser(user);
                                                            setEditingUser(false);
                                                        }}
                                                    >
                                                        View Details
                                                    </button>
                                                </td>

                                            </tr>

                                        ))}

                                        {filteredUsers.length === 0 && (
                                            <tr>
                                                <td colSpan="4">
                                                    No matching users found
                                                </td>
                                            </tr>
                                        )}

                                    </tbody>

                                </table>

                            </section>

                        )}

                        {/* COURSES TAB */}
                        {activeTab === "Courses" && (

                            <section className="admin-table-container">

                                <h2>Course Management</h2>

                                {/* Course Search */}
                                <div className="admin-user-controls">

                                    <input
                                        type="text"
                                        placeholder="Search by course name, instructor or category..."
                                        value={courseSearch}
                                        onChange={(e) => setCourseSearch(e.target.value)}
                                    />

                                </div>

                                <table className="admin-table">

                                    <thead>
                                        <tr>
                                            <th>Course Name</th>
                                            <th>Instructor</th>
                                            <th>Category</th>
                                            <th>Duration</th>
                                            <th>Price</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>

                                    <tbody>

                                        {filteredCourses.map((course) => (

                                            <tr key={course._id}>

                                                <td>{course.title}</td>
                                                <td>{course.instructor}</td>
                                                <td>{course.category}</td>
                                                <td>{course.duration}</td>
                                                <td>₹{course.price}</td>

                                                <td>
                                                    <button
                                                        className="view-details-btn"
                                                        onClick={() => {
                                                            setSelectedCourse(course);
                                                            setEditingCourse(false);
                                                        }}
                                                    >
                                                        View Details
                                                    </button>
                                                </td>

                                            </tr>

                                        ))}

                                        {filteredCourses.length === 0 && (
                                            <tr>
                                                <td colSpan="6">
                                                    No matching courses found
                                                </td>
                                            </tr>
                                        )}

                                    </tbody>

                                </table>

                            </section>

                        )}

                    </>

                )}

            </main>

            {/* USER DETAILS / EDIT MODAL */}
            {selectedUser && (

                <div
                    className="user-modal-overlay"
                    onClick={() => {
                        if (!deleting && !saving) {
                            setSelectedUser(null);
                            setEditingUser(false);
                        }
                    }}
                >

                    <div
                        className="user-modal"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <button
                            className="modal-close-btn"
                            onClick={() => {
                                if (!deleting && !saving) {
                                    setSelectedUser(null);
                                    setEditingUser(false);
                                }
                            }}
                        >
                            ✕
                        </button>

                        <div className="modal-user-icon">
                            👤
                        </div>

                        {editingUser ? (

                            <>
                                <h2>Edit User</h2>

                                <form onSubmit={handleUpdateUser}>

                                    <div className="modal-user-info">

                                        <div>
                                            <label>Full Name</label>
                                            <input
                                                type="text"
                                                name="name"
                                                value={editForm.name}
                                                onChange={handleEditChange}
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label>Email Address</label>
                                            <input
                                                type="email"
                                                name="email"
                                                value={editForm.email}
                                                onChange={handleEditChange}
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label>Account Role</label>
                                            <select
                                                name="role"
                                                value={editForm.role}
                                                onChange={handleEditChange}
                                            >
                                                <option value="student">Student</option>
                                                <option value="instructor">Instructor</option>
                                            </select>
                                        </div>

                                    </div>

                                    <button
                                        type="submit"
                                        className="modal-done-btn"
                                        disabled={saving}
                                    >
                                        {saving ? "Saving..." : "Save Changes"}
                                    </button>

                                    <button
                                        type="button"
                                        className="modal-done-btn"
                                        onClick={() => setEditingUser(false)}
                                        disabled={saving}
                                    >
                                        Cancel
                                    </button>

                                </form>
                            </>

                        ) : (

                            <>
                                <h2>User Details</h2>

                                <div className="modal-user-info">

                                    <div>
                                        <label>Full Name</label>
                                        <p>{selectedUser.name}</p>
                                    </div>

                                    <div>
                                        <label>Email Address</label>
                                        <p>{selectedUser.email}</p>
                                    </div>

                                    <div>
                                        <label>Account Role</label>
                                        <p>
                                            <span className={`role-badge ${selectedUser.role}`}>
                                                {selectedUser.role}
                                            </span>
                                        </p>
                                    </div>

                                    <div>
                                        <label>User ID</label>
                                        <p className="user-id-text">
                                            {selectedUser._id}
                                        </p>
                                    </div>

                                </div>

                                {selectedUser.role !== "admin" && (

                                    <>
                                        <button
                                            className="modal-done-btn"
                                            onClick={handleEditClick}
                                        >
                                            ✏️ Edit User
                                        </button>

                                        <button
                                            className="modal-done-btn"
                                            onClick={handleDeleteUser}
                                            disabled={deleting}
                                            style={{
                                                background: "#dc2626",
                                                marginTop: "10px"
                                            }}
                                        >
                                            {deleting ? "Deleting..." : "🗑️ Delete User"}
                                        </button>
                                    </>

                                )}

                                <button
                                    className="modal-done-btn"
                                    onClick={() => setSelectedUser(null)}
                                    disabled={deleting}
                                >
                                    Done
                                </button>

                            </>

                        )}

                    </div>

                </div>

            )}

            {/* COURSE DETAILS / EDIT MODAL */}
            {selectedCourse && (

                <div
                    className="user-modal-overlay"
                    onClick={() => {
                        if (!deletingCourse && !courseSaving) {
                            setSelectedCourse(null);
                            setEditingCourse(false);
                        }
                    }}
                >

                    <div
                        className={`user-modal ${editingCourse ? "course-edit-modal" : ""}`}
                        onClick={(e) => e.stopPropagation()}
                    >

                        <button
                            className="modal-close-btn"
                            onClick={() => {
                                if (!deletingCourse && !courseSaving) {
                                    setSelectedCourse(null);
                                    setEditingCourse(false);
                                }
                            }}
                        >
                            ✕
                        </button>

                        <div className="modal-user-icon">
                            📚
                        </div>

                        {editingCourse ? (

                            <>
                                <h2>Edit Course</h2>

                                <form
                                    className="course-edit-form"
                                    onSubmit={handleUpdateCourse}
                                >

                                    <div className="course-edit-fields">

                                        <div className="course-form-group">
                                            <label>Course Name</label>
                                            <input
                                                type="text"
                                                name="title"
                                                value={courseForm.title}
                                                onChange={handleCourseChange}
                                                required
                                            />
                                        </div>

                                        <div className="course-form-group">
                                            <label>Description</label>
                                            <textarea
                                                name="description"
                                                value={courseForm.description}
                                                onChange={handleCourseChange}
                                                rows="3"
                                            />
                                        </div>

                                        <div className="course-form-row">
                                            <div className="course-form-group">
                                                <label>Instructor</label>
                                                <input
                                                    type="text"
                                                    name="instructor"
                                                    value={courseForm.instructor}
                                                    onChange={handleCourseChange}
                                                    required
                                                />
                                            </div>

                                            <div className="course-form-group">
                                                <label>Category</label>
                                                <input
                                                    type="text"
                                                    name="category"
                                                    value={courseForm.category}
                                                    onChange={handleCourseChange}
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className="course-form-row">
                                            <div className="course-form-group">
                                                <label>Duration</label>
                                                <input
                                                    type="text"
                                                    name="duration"
                                                    value={courseForm.duration}
                                                    onChange={handleCourseChange}
                                                    required
                                                />
                                            </div>

                                            <div className="course-form-group">
                                                <label>Price (₹)</label>
                                                <input
                                                    type="number"
                                                    name="price"
                                                    value={courseForm.price}
                                                    onChange={handleCourseChange}
                                                    min="0"
                                                    required
                                                />
                                            </div>
                                        </div>

                                    </div>

                                    <div className="course-modal-actions">
                                        <button
                                            type="button"
                                            className="course-cancel-btn"
                                            onClick={() => setEditingCourse(false)}
                                            disabled={courseSaving}
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="submit"
                                            className="course-save-btn"
                                            disabled={courseSaving}
                                        >
                                            {courseSaving ? "Saving..." : "Save Course"}
                                        </button>
                                    </div>

                                </form>
                            </>

                        ) : (

                            <>
                                <h2>Course Details</h2>

                                <div className="modal-user-info">

                                    <div>
                                        <label>Course Name</label>
                                        <p>{selectedCourse.title}</p>
                                    </div>

                                    <div>
                                        <label>Description</label>
                                        <p>
                                            {selectedCourse.description || "No description available"}
                                        </p>
                                    </div>

                                    <div>
                                        <label>Instructor</label>
                                        <p>
                                            {selectedCourse.instructor || "Not available"}
                                        </p>
                                    </div>

                                    <div>
                                        <label>Category</label>
                                        <p>{selectedCourse.category}</p>
                                    </div>

                                    <div>
                                        <label>Duration</label>
                                        <p>{selectedCourse.duration}</p>
                                    </div>

                                    <div>
                                        <label>Course Price</label>
                                        <p>₹{selectedCourse.price}</p>
                                    </div>

                                    <div>
                                        <label>Course ID</label>
                                        <p className="user-id-text">
                                            {selectedCourse._id}
                                        </p>
                                    </div>

                                </div>

                                <button
                                    className="modal-done-btn"
                                    onClick={handleCourseEditClick}
                                >
                                    ✏️ Edit Course
                                </button>

                                <button
                                    className="modal-done-btn"
                                    onClick={handleDeleteCourse}
                                    disabled={deletingCourse}
                                    style={{
                                        background: "#dc2626",
                                        marginTop: "10px"
                                    }}
                                >
                                    {deletingCourse ? "Deleting..." : "🗑️ Delete Course"}
                                </button>

                                <button
                                    className="modal-done-btn"
                                    onClick={() => setSelectedCourse(null)}
                                    disabled={deletingCourse}
                                >
                                    Done
                                </button>

                            </>

                        )}

                    </div>

                </div>

            )}

        </div>
    );
}

export default AdminDashboard;