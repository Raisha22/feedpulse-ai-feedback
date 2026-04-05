import React, { useEffect, useState } from "react";
import axios from "axios";

function App() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch feedback
  const fetchFeedback = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/feedback");

      const uniqueData = Array.from(
        new Map(res.data.map((item) => [item._id, item])).values()
      );

      setFeedbacks(uniqueData);
    } catch (error) {
      console.error("Fetch error:", error);
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, []);

  // Submit feedback
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !description.trim()) {
      alert("Please fill all fields");
      return;
    }

    try {
      setLoading(true);

      await axios.post("http://localhost:5000/api/feedback", {
        title,
        description,
      });

      setTitle("");
      setDescription("");

      fetchFeedback();
    } catch (error) {
      console.error("Submit error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        fontFamily: "'Poppins', sans-serif", 
        minHeight: "100vh",
        padding: "30px",

        backgroundImage:
         "url('https://images.unsplash.com/photo-1557683316-973673baf926')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",

        backgroundColor: "rgba(0,0,0,0.65)",
        backgroundBlendMode: "darken",
      }}
    >
      <h1
        style={{
          textAlign: "center",
          color: "#fff",
          fontWeight: "600",
          letterSpacing: "1px",
        }}
      >
        FeedPulse 🚀
      </h1>

      {/* FORM */}
      <div
        style={{
          maxWidth: "420px",
          margin: "20px auto",
          padding: "20px",
          background: "#fff",
          borderRadius: "12px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
        }}
      >
        <form onSubmit={handleSubmit}>
          <input
            placeholder="Enter title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{
              width: "100%",
              padding: "10px",
              marginBottom: "10px",
              borderRadius: "6px",
              border: "1px solid #ccc",
              fontFamily: "'Poppins', sans-serif",
            }}
          />

          <textarea
            placeholder="Enter description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            style={{
              width: "100%",
              padding: "10px",
              borderRadius: "6px",
              border: "1px solid #ccc",
              resize: "vertical",
              fontFamily: "'Poppins', sans-serif",
              minHeight: "100px", 
            }}
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              marginTop: "12px",
              padding: "10px",
              background: "#007bff",
              color: "#fff",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "600",
              transition: "0.3s",
            }}
            onMouseOver={(e) => (e.target.style.background = "#0056b3")}
            onMouseOut={(e) => (e.target.style.background = "#007bff")}
          >
            {loading ? "Submitting..." : "Submit"}
          </button>
        </form>
      </div>

      {/* FEEDBACK LIST */}
      <div style={{ maxWidth: "650px", margin: "auto" }}>
        <h2 style={{ color: "#fff", marginBottom: "10px" }}>
          Feedback List
        </h2>

        {feedbacks.length === 0 ? (
          <p style={{ color: "#fff" }}>No feedback yet</p>
        ) : (
          feedbacks.map((f) => (
            <div
              key={f._id}
              style={{
                background: "#fff",
                padding: "15px",
                marginBottom: "15px",
                borderRadius: "12px",
                boxShadow: "0 4px 10px rgba(0,0,0,0.25)",
                transition: "0.3s",
              }}
              onMouseOver={(e) =>
                (e.currentTarget.style.transform = "scale(1.02)")
              }
              onMouseOut={(e) =>
                (e.currentTarget.style.transform = "scale(1)")
              }
            >
              <h3 style={{ marginBottom: "5px" }}>{f.title}</h3>
              <p>{f.description}</p>

              {/* CATEGORY */}
              <p>
                <b>Category:</b>{" "}
                <span
                  style={{
                    padding: "4px 10px",
                    borderRadius: "6px",
                    background: "#e0e0e0",
                  }}
                >
                  {f.aiCategory || "Processing..."}
                </span>
              </p>

              {/* PRIORITY */}
              <p>
                <b>Priority:</b>{" "}
                <span
                  style={{
                    padding: "4px 10px",
                    borderRadius: "6px",
                    color: "#fff",
                    background:
                      f.priority === "High"
                        ? "red"
                        : f.priority === "Medium"
                        ? "orange"
                        : "green",
                  }}
                >
                  {f.priority || "Loading..."}
                </span>
              </p>

              {/* SUMMARY */}
              <p>
                <b>Summary:</b> {f.summary || "Generating..."}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;