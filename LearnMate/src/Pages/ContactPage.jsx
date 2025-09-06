import { useState } from "react";
import { useFirebase } from "../Context/Firebase";
import Navbar from "../Components/Navbar";

function ContactPage() {
  const { saveContactMessage } = useFirebase();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await saveContactMessage(formData.name, formData.email, formData.message);
      setSubmitted(true);
      setFormData({ name: "", email: "", message: "" });
    } catch (err) {
      setError("Failed to send message. Please try again.");
    }
  };

  return (
    <>
           <Navbar/>
    <div className="w-full min-h-screen bg-[#EEFBF2] px-4 sm:px-6 md:px-20 py-12">
 
      <h1 className="text-4xl font-bold text-center text-[#2F9456] mb-4">
        Contact LearnMate
      </h1>
      <p className="text-center text-gray-700 mb-12">
        Have questions or suggestions? Send us a message and we will get back to
        you as soon as possible.
      </p>

      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-lg p-8 flex flex-col md:flex-col gap-8">
        {/* Contact Form */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col gap-4">
          <input
            type="text"
            name="name"
            placeholder="Your Name"
            value={formData.name}
            onChange={handleChange}
            required
            className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#2F9456]"
          />
          <input
            type="email"
            name="email"
            placeholder="Your Email"
            value={formData.email}
            onChange={handleChange}
            required
            className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#2F9456]"
          />
          <textarea
            name="message"
            placeholder="Your Message"
            value={formData.message}
            onChange={handleChange}
            required
            rows={5}
            className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#2F9456]"
          />
          <button
            type="submit"
            className="bg-[#2F9456] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#237443] transition"
          >
            Send Message
          </button>
          {submitted && (
            <p className="text-green-600 mt-2">Your message has been sent!</p>
          )}
        </form>
      </div>
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-lg p-8 flex flex-col md:flex-col gap-8 mt-9">
        {/* Contact Info */}
        <div className="flex-1 flex flex-col justify-center gap-4 text-gray-700">
          <h2 className="text-2xl font-semibold text-[#2F9456]">Reach Us At</h2>
          <p>Email: wdeepdas1234567890@gmail.com</p>
          <p>Phone: +1 234 567 890</p>
          <p>Address: 123 LearnMate Street, Knowledge City, Country</p>
        </div>
      </div>
    </div>
    </>
  );
}

export default ContactPage;
