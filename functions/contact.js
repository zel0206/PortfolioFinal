const allowedProjectTypes = new Set([
  "Internship or job opportunity",
  "Freelance website",
  "Class or collaboration project",
  "General question",
]);

export async function onRequestPost({ request, env }) {
  const headers = {
    "Cache-Control": "no-store",
    "Content-Type": "application/json;charset=utf-8",
  };

  try {
    const formData = await request.formData();
    const submission = {
      name: clean(formData.get("name"), 80),
      email: clean(formData.get("email"), 120),
      projectType: clean(formData.get("projectType"), 80),
      message: clean(formData.get("message"), 2000),
      website: clean(formData.get("website"), 120),
    };

    if (submission.website) {
      return Response.json(
        { message: "Thanks. Your message was received." },
        { headers }
      );
    }

    const validationError = validateSubmission(submission);

    if (validationError) {
      return Response.json({ message: validationError }, { status: 400, headers });
    }

    if (!env.CONTACT_DB) {
      return Response.json(
        { message: "Contact storage is not configured yet." },
        { status: 500, headers }
      );
    }

    await env.CONTACT_DB.prepare(
      `INSERT INTO contact_messages
        (name, email, project_type, message, user_agent, created_at)
        VALUES (?, ?, ?, ?, ?, datetime('now'))`
    )
      .bind(
        submission.name,
        submission.email,
        submission.projectType,
        submission.message,
        clean(request.headers.get("user-agent"), 240)
      )
      .run();

    return Response.json(
      { message: "Thanks. Your message was received." },
      { headers }
    );
  } catch (error) {
    return Response.json(
      { message: "Something went wrong. Please try again later." },
      { status: 500, headers }
    );
  }
}

export function onRequestGet() {
  return Response.json(
    { message: "Contact endpoint is ready. Submit the contact form with POST." },
    {
      headers: {
        "Cache-Control": "no-store",
        "Content-Type": "application/json;charset=utf-8",
      },
    }
  );
}

function clean(value, maxLength) {
  return String(value || "")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, maxLength);
}

function validateSubmission(submission) {
  if (submission.name.length < 2) return "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(submission.email)) {
    return "Please enter a valid email address.";
  }
  if (!allowedProjectTypes.has(submission.projectType)) {
    return "Please choose a project type.";
  }
  if (submission.message.length < 20) {
    return "Please write a message with at least 20 characters.";
  }
  return "";
}
