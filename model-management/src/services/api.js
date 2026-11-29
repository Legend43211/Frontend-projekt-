const BASE_URL = "/api";

function getHeaders() {
  const token = localStorage.getItem("token");
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

async function parseError(res, fallback) {
  const text = await res.text();
  if (!text) return `${fallback} (${res.status} ${res.statusText})`;
  try {
    const data = JSON.parse(text);
    if (data.errors) {
      const details = Object.entries(data.errors)
        .map(([field, msgs]) => `${field}: ${[].concat(msgs).join(", ")}`)
        .join(" | ");
      return details || data.title || fallback;
    }
    return data.detail || data.title || text;
  } catch {
    return text;
  }
}

// ─── Auth ────────────────────────────────────────────────────
export async function loginApi(email, password) {
  const res = await fetch(`${BASE_URL}/Account/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    throw new Error(await parseError(res, "Login failed"));
  }
  const text = (await res.text()).trim();
  if (text.startsWith("{")) {
    const parsed = JSON.parse(text);
    return parsed.jwt || parsed.token || text;
  }
  return text.replace(/^"|"$/g, "");
}

// ─── Models ──────────────────────────────────────────────────
export async function getModels() {
  const res = await fetch(`${BASE_URL}/Models`, { headers: getHeaders() });
  if (!res.ok) throw new Error(await parseError(res, "Failed to fetch models"));
  return res.json();
}

export async function createModel(modelData) {
  const res = await fetch(`${BASE_URL}/Models`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(modelData),
  });
  if (!res.ok) {
    throw new Error(await parseError(res, "Failed to create model"));
  }
  return res.json();
}

// ─── Managers ────────────────────────────────────────────────
export async function getManagers() {
  const res = await fetch(`${BASE_URL}/Managers`, { headers: getHeaders() });
  if (!res.ok) throw new Error(await parseError(res, "Failed to fetch managers"));
  return res.json();
}

export async function createManager(managerData) {
  const res = await fetch(`${BASE_URL}/Managers`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(managerData),
  });
  if (!res.ok) {
    throw new Error(await parseError(res, "Failed to create manager"));
  }
  return res.json();
}

// ─── Jobs ────────────────────────────────────────────────────
// Manager: returns all jobs with models. Model: returns only their own jobs.
export async function getJobs() {
  const res = await fetch(`${BASE_URL}/Jobs`, { headers: getHeaders() });
  if (!res.ok) throw new Error(await parseError(res, "Failed to fetch jobs"));
  return res.json();
}

export async function getJob(jobId) {
  const res = await fetch(`${BASE_URL}/Jobs/${jobId}`, { headers: getHeaders() });
  if (!res.ok) throw new Error(await parseError(res, "Failed to fetch job"));
  return res.json();
}

export async function createJob(jobData) {
  const res = await fetch(`${BASE_URL}/Jobs`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(jobData),
  });
  if (!res.ok) {
    throw new Error(await parseError(res, "Failed to create job"));
  }
  return res.json();
}

// ─── Job-Model assignments (Izzet) ───────────────────────────
export async function addModelToJob(jobId, modelId) {
  const res = await fetch(`${BASE_URL}/Jobs/${jobId}/model/${modelId}`, {
    method: "POST",
    headers: getHeaders(),
  });
  if (!res.ok) {
    throw new Error(await parseError(res, "Failed to add model to job"));
  }
  return res.json();
}

export async function removeModelFromJob(jobId, modelId) {
  const res = await fetch(`${BASE_URL}/Jobs/${jobId}/model/${modelId}`, {
    method: "DELETE",
    headers: getHeaders(),
  });
  if (!res.ok) {
    throw new Error(await parseError(res, "Failed to remove model from job"));
  }
  return true;
}

// ─── Expenses (Izzet) ────────────────────────────────────────
// Manager: get all expenses (filter by jobId in UI)
export async function getExpenses() {
  const res = await fetch(`${BASE_URL}/Expenses`, {
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error(await parseError(res, "Failed to fetch expenses"));
  return res.json();
}

// Model / Manager: get expenses for a specific model
export async function getExpensesByModel(modelId) {
  const res = await fetch(`${BASE_URL}/Expenses/model/${modelId}`, {
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error(await parseError(res, "Failed to fetch model expenses"));
  return res.json();
}

// Model: create expense { modelId, jobId, date, text, amount }
export async function addExpense(expenseData) {
  const res = await fetch(`${BASE_URL}/Expenses`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(expenseData),
  });
  if (!res.ok) {
    throw new Error(await parseError(res, "Failed to add expense"));
  }
  return res.json();
}

// ─── Model's own jobs (Izzet) ────────────────────────────────
export async function getModelJobs(modelId) {
  const res = await fetch(`${BASE_URL}/Models/${modelId}/jobs`, {
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error(await parseError(res, "Failed to fetch model jobs"));
  return res.json();
}
