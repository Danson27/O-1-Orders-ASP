import React, { useState } from 'react';

function Register() {
    // State for the input fields
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        passwordConfirm: '',
        profilePic: null
    });

    // State for validation errors
    const [errors, setErrors] = useState({});
    
    // State to track successful submission (for UI feedback)
    const [isSubmitting, setIsSubmitting] = useState(false);

    // State to track if the form was successfully submitted
    const [submitSuccess, setSubmitSuccess] = useState(false);

    // Handle standard text inputs
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        
        // Clear the specific error when the user starts typing again
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: null }));
        }
    };

    // Handle the file upload separately
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setFormData(prev => ({
            ...prev,
            profilePic: file
        }));
        
        if (errors.profilePic) {
            setErrors(prev => ({ ...prev, profilePic: null }));
        }
    };

    // The Validation Engine
    const validateForm = () => {
        let newErrors = {};

        // Check if required text fields are empty
        if (!formData.username.trim()) newErrors.username = "Username is required";
        
        // Password Rules: Min 8 chars, must contain a letter and a number
        const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;
        
        if (!formData.password) {
            newErrors.password = "Password is required";
        } else if (!passwordRegex.test(formData.password)) {
            newErrors.password = "Password must be at least 8 characters and include a letter and a number";
        }

        // Confirm Password Match
        if (formData.password !== formData.passwordConfirm) {
            newErrors.passwordConfirm = "Passwords do not match";
        }

        // Profile Picture Check
        if (!formData.profilePic) {
            newErrors.profilePic = "Please upload a profile picture";
        }

        return newErrors;
    };

    // Handle Form Submission
    const handleSubmit = (e) => {
        e.preventDefault(); // Prevent the default browser refresh

        
        // Reset the success message if they try to submit again
        setSubmitSuccess(false);
        
        const validationErrors = validateForm();

        // If there are errors, stop and show them
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        // If valid, simulate submission
        setIsSubmitting(true);
        console.log("Validation passed! Form Data ready for API:", formData);
        
        // TODO: Call the fetch() API function here to send data to Ex3 server
        // Example: await registerUser(formData);
        
        // Reset the submission state after a delay (just for testing the UI)
        setTimeout(() => {
            setIsSubmitting(false);

            setSubmitSuccess(true);

            setFormData({
                username: '',
                password: '',
                passwordConfirm: '',
                profilePic: null
            });
        }, 2000)
    };

   return (
        <div className="register-container" style={{ maxWidth: '400px', margin: '0 auto', padding: '20px' }}>
            <h2>Create an Account</h2>
            
            {/* Success Message Block */}
            {submitSuccess && (
                <div style={{ padding: '10px', backgroundColor: '#d4edda', color: '#155724', borderRadius: '4px', marginBottom: '15px' }}>
                    Registration successful! You can now log in.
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
                    {/* placeholder text to guide the user */}
                    <input 
                        type="password" 
                        id="password" 
                        name="password" 
                        value={formData.password} 
                        onChange={handleChange} 
                        placeholder="Min 8 chars, 1 letter, 1 number"
                        style={{ padding: '8px', borderColor: errors.password ? 'red' : '#ccc' }}
                    />
                    {errors.password && <span style={{ color: 'red', fontSize: '12px' }}>{errors.password}</span>}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label htmlFor="passwordConfirm">Confirm Password</label>
                    <input 
                        type="password" 
                        id="passwordConfirm" 
                        name="passwordConfirm" 
                        value={formData.passwordConfirm} 
                        onChange={handleChange} 
                        style={{ padding: '8px', borderColor: errors.passwordConfirm ? 'red' : '#ccc' }}
                    />
                    {errors.passwordConfirm && <span style={{ color: 'red', fontSize: '12px' }}>{errors.passwordConfirm}</span>}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label htmlFor="profilePic">Profile Picture</label>
                    <input 
                        type="file" 
                        id="profilePic" 
                        name="profilePic" 
                        accept="image/*" 
                        onChange={handleFileChange} 
                    />
                    {errors.profilePic && <span style={{ color: 'red', fontSize: '12px' }}>{errors.profilePic}</span>}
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
                    {isSubmitting ? 'Signing Up...' : 'Sign Up'}
                </button>
            </form>
        </div>
    );
}

export default Register;