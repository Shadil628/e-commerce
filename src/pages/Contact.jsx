
import React, { useRef, useState } from "react";
import { Link } from "react-router-dom"
import emailjs from "@emailjs/browser";
import "./css/Contact.css";

const Contact = () => {
    const formRef = useRef();

    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setSuccess("");
        setError("");

        try {
            await emailjs.sendForm(
                "service_e73nfee",
                "template_9nttgvd",
                formRef.current,
                {
                    publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
                }
            );

            setSuccess("Your message has been sent successfully!");
            formRef.current.reset();
        } catch (err) {
            console.error(err);
            setError("Failed to send message. Please try again.");
        } finally {
            setLoading(false);
        }
    };


    return (
        <section className="contact-page">
            <div className="contact-shell">

                <Link to="/" className="back-home">
                    ← Back to Home
                </Link>

                <div className="contact-heading">
                    <h1>Get In Touch</h1>
                    <p>
                        We'd love to hear from you. Whether you have a question
                        about our products or need assistance, we're here to help.
                    </p>
                </div>

                <div className="contact-container">

                    {/* LEFT CONTACT INFORMATION */}
                    <div className="contact-info">
                        <h2>Contact Information</h2>
                        <p className="info-description">
                            Have questions? Our team is always ready to help you
                            with your shopping experience.
                        </p>

                        <div className="contact-detail">
                            <span>☎</span>
                            <div>
                                <h3>Call Us</h3>
                                <p>Customer Support</p>
                            </div>
                        </div>

                        <div className="contact-detail">
                            <span>✉</span>
                            <div>
                                <h3>Email Us</h3>
                                <p>support@mystore.com</p>
                            </div>
                        </div>

                        <div className="contact-detail">
                            <span>⌖</span>
                            <div>
                                <h3>Our Store</h3>
                                <p>MY STORE</p>
                            </div>
                        </div>

                        <div className="contact-decoration"></div>
                    </div>

                    {/* RIGHT CONTACT FORM */}
                    <div className="contact-form-wrapper">
                        <h2>Send us a message</h2>
                        <p>Fill in the details below and we'll get back to you.</p>

                        <form ref={formRef} onSubmit={handleSubmit}>

                            <div className="contact-input-row">
                                <div className="contact-field">
                                    <label>Your Name</label>
                                    <input
                                        type="text"
                                        name="from_name"
                                        placeholder="Enter your name"
                                        required
                                    />
                                </div>

                                <div className="contact-field">
                                    <label>Your Email</label>
                                    <input
                                        type="email"
                                        name="from_email"
                                        placeholder="Enter your email"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="contact-field">
                                <label>Subject</label>
                                <input
                                    type="text"
                                    name="subject"
                                    placeholder="How can we help you?"
                                    required
                                />
                            </div>

                            <div className="contact-field message-field">
                                <label>Message</label>
                                <textarea
                                    name="message"
                                    placeholder="Write your message..."
                                    rows="4"
                                    required
                                />
                            </div>

                            <button type="submit" disabled={loading}>
                                {loading ? "Sending..." : "Send Message"}
                                <span> ↗</span>
                            </button>

                            {success && (
                                <p className="contact-success">{success}</p>
                            )}

                            {error && (
                                <p className="contact-error">{error}</p>
                            )}

                        </form>
                    </div>

                </div>
            </div>
        </section>
    );

};

export default Contact;
