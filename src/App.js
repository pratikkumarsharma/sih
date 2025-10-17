import React, { useState } from 'react';
import Login from './Login.jsx';
import PremiumTeacherDashboard from './PremiumTeacherDashboard.jsx';
import StudentDashboard from './StudentDashboard.jsx';

function App() {
    const [loggedInUser, setLoggedInUser] = useState(null); // can be 'teacher', 'student', or null

    const handleLoginSuccess = (userType) => {
        setLoggedInUser(userType);
    };

    /**
     * Handles the logout action by resetting the loggedInUser state.
     * This function is passed as a prop to the dashboard components.
     */
    const handleLogout = () => {
        setLoggedInUser(null);
    };

    if (loggedInUser === 'teacher') {
        // Pass the handleLogout function as an onLogout prop
        return <PremiumTeacherDashboard onLogout={handleLogout} />;
    }

    if (loggedInUser === 'student') {
        // Pass the handleLogout function as an onLogout prop
        return <StudentDashboard onLogout={handleLogout} />;
    }

    return <Login onLoginSuccess={handleLoginSuccess} />;
}

export default App;
