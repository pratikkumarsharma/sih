import React, { useState } from 'react';

// Step 1: Import your local image from the assets folder.
// React's build process will handle the path correctly.
import backgroundImage from './assets/Gemini_Generated_Image_vp2nlyvp2nlyvp2n.png';

const Login = ({ onLoginSuccess }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [usernameError, setUsernameError] = useState('');
    const [passwordError, setPasswordError] = useState('');

    const handleLogin = (event) => {
        event.preventDefault();
        let isUsernameValid = false;
        let isPasswordValid = false;

        if (username.trim() !== '') {
            setUsernameError('');
            isUsernameValid = true;
        } else {
            setUsernameError('Please enter a valid username.');
        }

        if (password.trim().length >= 3) {
            setPasswordError('');
            isPasswordValid = true;
        } else {
            setPasswordError('Your password must be at least 3 characters.');
        }

        if (isUsernameValid && isPasswordValid) {
            if (username === 'student' && password === '123') {
                onLoginSuccess('student');
            } else if (username === 'teacher' && password === '123') {
                onLoginSuccess('teacher');
            } else {
                setUsernameError('Invalid username or password.');
                setPasswordError('Invalid username or password.');
            }
        }
    };

    return (
        <>
            {/* Custom CSS styles are defined here */}
            <style>{`
                .form-bg {
                    background-color: rgba(0, 0, 0, 0.75);
                    backdrop-filter: blur(10px);
                    -webkit-backdrop-filter: blur(10px);
                }
                .input-field {
                    background-color: #333;
                    color: #fff; /* Ensures typed text is visible */
                    border: 1px solid #555;
                }
                .input-field:focus {
                    outline: none;
                    border-color: #2563eb; /* Tailwind's blue-600 */
                    box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.4);
                }
                .footer-bg {
                    background-color: rgba(0, 0, 0, 0.75);
                }
                .form-checkbox:checked {
                    background-color: #2563eb;
                    border-color: #2563eb;
                }
            `}</style>
            <div
                className="min-h-screen bg-black text-white flex flex-col font-sans"
                style={{
                    // Step 2: Use the imported image variable here.
                    backgroundImage: `linear-gradient(rgba(0,0,0,0.65), rgba(0,0,0,0.65)), url(${backgroundImage})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundAttachment: 'fixed',
                }}
            >
                {/* Header */}
                <header className="py-4 px-4 sm:px-8 md:px-16 lg:px-24">
                    <div className="logo">
                        <h1 className="text-3xl sm:text-4xl font-bold text-blue-500">EduPortal</h1>
                    </div>
                </header>

                {/* Main Form */}
                <main className="flex justify-center items-center flex-grow py-12 px-4">
                    <div className="form-bg p-8 sm:p-12 md:p-16 rounded-md w-full max-w-md">
                        <h1 className="text-3xl font-bold mb-8">Sign In</h1>
                        <form onSubmit={handleLogin} noValidate>
                            <div className="space-y-4">
                                <div>
                                    <input
                                        type="text"
                                        placeholder="Username"
                                        className={`w-full p-4 rounded-md input-field border transition duration-200 ${usernameError ? 'border-red-500' : 'border-gray-600'}`}
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        required
                                    />
                                    {usernameError && <p className="text-red-500 text-sm mt-1">{usernameError}</p>}
                                </div>
                                <div>
                                    <input
                                        type="password"
                                        placeholder="Password"
                                        className={`w-full p-4 rounded-md input-field border transition duration-200 ${passwordError ? 'border-red-500' : 'border-gray-600'}`}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                    {passwordError && <p className="text-red-500 text-sm mt-1">{passwordError}</p>}
                                </div>
                            </div>

                            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-4 rounded-md mt-8 transition duration-200">
                                Sign In
                            </button>

                            <div className="text-center mt-4">
                                <a href="#" className="text-gray-400 hover:text-white hover:underline transition duration-200">Forgot password?</a>
                            </div>

                            <div className="mt-8 flex items-center justify-between">
                                <label className="flex items-center text-gray-400 cursor-pointer">
                                    <input type="checkbox" className="form-checkbox h-5 w-5 bg-gray-700 border-gray-600 rounded text-blue-500 focus:ring-0" />
                                    <span className="ml-2">Remember me</span>
                                </label>
                            </div>

                            <div className="mt-8 text-gray-400">
                                New to EduPortal? <a href="#" className="text-white hover:underline font-medium">Sign up now</a>.
                            </div>

                            <div className="mt-4 text-xs text-gray-500">
                                This page is protected by Google reCAPTCHA to ensure you're not a bot.
                                <a href="#" className="text-blue-500 hover:underline"> Learn more.</a>
                            </div>
                        </form>
                    </div>
                </main>

                {/* Footer */}
                <footer className="footer-bg py-12 px-4 sm:px-8 md:px-16 lg:px-24 mt-20 text-gray-400">
                    <div className="max-w-5xl mx-auto">
                        <p className="mb-8">Questions? Contact our <a href="#" className="hover:underline">Support Center</a></p>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 text-sm">
                            <a href="#" className="hover:underline">FAQ</a>
                            <a href="#" className="hover:underline">Help Center</a>
                            <a href="#" className="hover:underline">Terms of Use</a>
                            <a href="#" className="hover:underline">Privacy</a>
                            <a href="#" className="hover:underline">Cookie Preferences</a>
                            <a href="#" className="hover:underline">Corporate Information</a>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
};

export default Login;