
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom'; 

function Login() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        username: '',
        password: ''
    });

    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [loginSuccess, setLoginSuccess] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: null }));
        }
    };

    const validateForm = () => {
        let newErrors = {};
        if (!formData.username.trim()) newErrors.username = "Username is required";
        if (!formData.password) newErrors.password = "Password is required";
        return newErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoginSuccess(false);

        const validationErrors = validateForm();

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setIsSubmitting(true);
        console.log("Login Form Data ready for API:", formData);
        
        try {
            const response = await fetch('http://localhost:3000/api/tokens', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    username: formData.username,
                    password: formData.password
                })
            });

            const data = await response.json();
            // temp add
            console.log("Backend Login Response:", data);

            if (response.ok) {
                // SUCCESS: Store user metadata locally
                localStorage.setItem('currentUserId', data.userId);
                
                setIsSubmitting(false);
                setLoginSuccess(true);
                setTimeout(() => {
                    navigate('/'); 
                }, 1000);
                
                // setFormData({
                //     username: '',
                //     password: ''
                // });
            } else {
                // FAILED: Display backend authorization errors
                setIsSubmitting(false);
                setErrors({ password: data.error });
            }

        } catch (networkError) {
            setIsSubmitting(false);
            console.error("Network request failed:", networkError);
            setErrors({ password: "Could not connect to the server. Try again later." });
        }
    };

    return (
        <div className="login-container" style={{ maxWidth: '400px', margin: '0 auto', padding: '20px' }}>
            <h2>Welcome Back</h2>
            
            {loginSuccess && (
                <div style={{ padding: '10px', backgroundColor: '#d4edda', color: '#155724', borderRadius: '4px', marginBottom: '15px' }}>
                    Login successful! Your hunger is one step closer to being gone...
                </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label htmlFor="username">Username</label>
                    <input 
                        type="text" 
                        id="username" 
                        name="username" 
                        value={formData.username} 
                        onChange={handleChange} 
                        style={{ padding: '8px', borderColor: errors.username ? 'red' : '#ccc' }}
                    />
                    {errors.username && <span style={{ color: 'red', fontSize: '12px' }}>{errors.username}</span>}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label htmlFor="password">Password</label>
                    <input 
                        type="password" 
                        id="password" 
                        name="password" 
                        value={formData.password} 
                        onChange={handleChange} 
                        style={{ padding: '8px', borderColor: errors.password ? 'red' : '#ccc' }}
                    />
                    {errors.password && <span style={{ color: 'red', fontSize: '12px' }}>{errors.password}</span>}
                </div>

                <button 
                    type="submit" 
                    disabled={isSubmitting}
                    style={{ 
                        padding: '10px', 
                        backgroundColor: '#00c2e8', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '4px',
                        cursor: isSubmitting ? 'not-allowed' : 'pointer',
                        fontWeight: 'bold'
                    }}
                >
                    {isSubmitting ? 'Logging In...' : 'Log In'}
                </button>
            </form>
            <p>Don't have an account? <Link to="/register">Sign up here</Link></p>
        </div>
    );
}

export default Login;