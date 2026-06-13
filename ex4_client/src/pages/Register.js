import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';


function Register() {

    const navigate = useNavigate();
    // State for the input fields
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        passwordConfirm: '',
        name: '',
        phone:'',
        address:'',
        profilePic: null,
        role: 'customer'
    });

    const [useDefaultPic, setUseDefaultPic] = useState(false);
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

        // Username Rules
        const usernameRegex = /^[a-z0-9]+$/;
        // Check if required text fields are empty
        if (!formData.username.trim()) {newErrors.username = "Username is required";}
        else if (!usernameRegex.test(formData.username)) {
            newErrors.username = "Username can only contain lowercase letters and numbers (no spaces)";
        }

        // Password Rules: Min 8 chars, must contain a letter and a number
        const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;
        
        if (!formData.password) { newErrors.password = "Password is required"; } 
        else if (!passwordRegex.test(formData.password)) {
            newErrors.password = "Password must be at least 8 characters and include a letter and a number";
        }

        // Confirm Password Match
        if (formData.password !== formData.passwordConfirm) {
            newErrors.passwordConfirm = "Passwords do not match";
        }

        // Profile Picture Check: Only require it if they DID NOT check the default box
        if (!useDefaultPic && !formData.profilePic) {
            newErrors.profilePic = "Please upload a profile picture or use the default option";
        }

        // Backend Fields Validation
        if (!formData.name.trim()) newErrors.name = "Name is required";
        if (!formData.phone.trim()) newErrors.phone = "Phone number is required";
        if (!formData.address.trim()) newErrors.address = "Address is required";

        return newErrors;
    };

    // Handle Form Submission
    const handleSubmit = async (e) => {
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
        try {
            const submitData = new FormData();
            submitData.append('username', formData.username);
            submitData.append('password', formData.password);
            submitData.append('name', formData.name);
            submitData.append('phone', formData.phone);
            submitData.append('address', formData.address);
            submitData.append('role', formData.role);
            
            // Append the actual file object ONLY if the default box is not checked
            if (!useDefaultPic && formData.profilePic) {
                submitData.append('profilePic', formData.profilePic);
            }

            const response = await fetch('http://localhost:3000/api/users', {
                method: 'POST',
                body: submitData 
            });

            const data = await response.json();

            if (response.ok) {
                setSubmitSuccess(true);
                setIsSubmitting(false);
                setFormData({
                    username: '',
                    password: '',
                    passwordConfirm: '',
                    name: '',
                    phone: '',
                    address: '',
                    profilePic: null
                });
                // Wait 1.5 seconds so they see the success message, then redirect to login
                setTimeout(() => {
                    navigate('/login');
                }, 1500);
            } else {
                setIsSubmitting(false);
                setErrors({ submit: data.error || "Registration failed. Please try again." });
            }

        } catch (networkError) {
            setIsSubmitting(false);
            console.error("Network request failed:", networkError);
            setErrors({ submit: "Could not connect to the server. Try again later." });
        }
    };

  return (
        <div className="register-container" style={{ maxWidth: '400px', margin: '0 auto', padding: '20px' }}>
            <h2>Create an Account</h2>
            
            {/* Success Message Block */}
            {submitSuccess && (
                <div style={{ padding: '10px', backgroundColor: '#d4edda', color: '#155724', borderRadius: '4px', marginBottom: '15px' }}>
                    Registration successful! Redirecting to login...
                </div>
            )}
            {/* Display Server Errors */}
            {errors.submit && (
                <div style={{ padding: '10px', backgroundColor: '#f8d7da', color: '#721c24', borderRadius: '4px', marginBottom: '15px' }}>
                    {errors.submit}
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
                        placeholder="Lowercase letters & numbers only"
                        style={{ padding: '8px', borderColor: errors.username ? 'red' : '#ccc' }}
                    />
                    {errors.username && <span style={{ color: 'red', fontSize: '12px' }}>{errors.username}</span>}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label htmlFor="name">Name</label>
                    <input 
                        type="text" 
                        id="name" 
                        name="name" 
                        value={formData.name} 
                        onChange={handleChange} 
                        placeholder= "The name that others will see"
                        style={{ padding: '8px', borderColor: errors.name ? 'red' : '#ccc' }}
                    />
                    {errors.name && <span style={{ color: 'red', fontSize: '12px' }}>{errors.name}</span>}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label htmlFor="password">Password</label>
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
                    <label htmlFor="phone">Phone Number</label>
                    <input 
                        type="tel" 
                        id="phone" 
                        name="phone" 
                        value={formData.phone} 
                        onChange={handleChange} 
                        style={{ padding: '8px', borderColor: errors.phone ? 'red' : '#ccc' }}
                    />
                    {errors.phone && <span style={{ color: 'red', fontSize: '12px' }}>{errors.phone}</span>}
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label htmlFor="address">Delivery Address</label>
                    <input 
                        type="text" 
                        id="address" 
                        name="address" 
                        value={formData.address} 
                        onChange={handleChange} 
                        style={{ padding: '8px', borderColor: errors.address ? 'red' : '#ccc' }}
                    />
                    {errors.address && <span style={{ color: 'red', fontSize: '12px' }}>{errors.address}</span>}
                </div>
                {/* CHECKBOS FOR ADMIN ROLE */}
                <div style={{display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: formData.role === 'admin' ? '#ffeeba' : '#f8f9fa', borderRadius: '4px', border: '1px solid #dee2e6' }}>
                    <input
                        type="checkbox"
                        id="adminRoleCheck"
                        checked={formData.role === 'admin'}
                        onChange={(e) =>{
                            setFormData(prev => ({
                                ...prev,
                                role: e.target.checked ? 'admin' : 'customer'
                            }));
                            }}
                            style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                    />
                    <label htmlFor="adminRoleCheck" style={{ cursor: 'pointer', margin: 0, fontWeight: 'bold', color: '#856404' }}>
                        👑 Register as System Admin
                    </label>
                </div>
                {/* THE CHECKBOX FOR DEFAULT PICTURE */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <input 
                        type="checkbox" 
                        id="defaultPicCheck" 
                        checked={useDefaultPic}
                        onChange={(e) => {
                            setUseDefaultPic(e.target.checked);
                            // Clear picture error if they check the box
                            if (e.target.checked && errors.profilePic) {
                                setErrors(prev => ({ ...prev, profilePic: null }));
                            }
                        }}
                        style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                    />
                    <label htmlFor="defaultPicCheck" style={{ cursor: 'pointer', margin: 0 }}>
                        I don't have a picture (Use default)
                    </label>
                </div>

                {/* Conditionally render the File Input ONLY if the box is NOT checked */}
                {!useDefaultPic && (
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
                )}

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
                        fontWeight: 'bold',
                        marginTop: '10px'
                    }}
                >
                    {isSubmitting ? 'Signing Up...' : 'Sign Up'}
                </button>
            </form>
            
            <div style={{ marginTop: '20px', textAlign: 'center' }}>
                <p>Already have an account? <Link to="/login">Log in here</Link></p>
            </div>
        </div>
    );
}

export default Register;