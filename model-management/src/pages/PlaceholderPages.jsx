import { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import {
  addExpense,
  addModelToJob,
  getExpenses,
  getJobs,
  getModels,
  removeModelFromJob,
} from "../services/api";

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("da-DK");
}

function modelName(model) {
  return [model.firstName, model.lastName].filter(Boolean).join(" ") ||
    `Model #${model.modelId}`;
}

function jobName(job) {
  return job.customer || `Job #${job.jobId}`;
}

function expenseKey(expense, index) {
  return expense.expenseId ?? expense.id ?? `${expense.jobId}-${index}`;
}

export function JobsListPage() {
  const [jobs, setJobs] = useState([]);
  const [models, setModels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedModels, setSelectedModels] = useState({});
  const [pendingAction, setPendingAction] = useState("");
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [expensesLoading, setExpensesLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        const [jobsData, modelsData] = await Promise.all([getJobs(), getModels()]);
        if (!cancelled) {
          setJobs(jobsData);
          setModels(modelsData);
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadData();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (selectedJobId === null) {
      return undefined;
    }

    let cancelled = false;

    async function loadExpenses() {
      try {
        const allExpenses = await getExpenses();
        if (!cancelled) {
          setExpenses(
            allExpenses.filter(
              (expense) => String(expense.jobId) === String(selectedJobId)
            )
          );
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setExpensesLoading(false);
      }
    }

    loadExpenses();
    return () => {
      cancelled = true;
    };
  }, [selectedJobId]);

  async function handleAddModel(jobId) {
    const modelId = selectedModels[jobId];
    if (!modelId) return;

    setError("");
    setSuccess("");
    setPendingAction(`${jobId}:add`);
    try {
      await addModelToJob(jobId, modelId);
      setJobs(await getJobs());
      setSelectedModels((current) => ({ ...current, [jobId]: "" }));
      setSuccess("Model added to the job.");
    } catch (err) {
      setError(err.message);
    } finally {
      setPendingAction("");
    }
  }

  async function handleRemoveModel(jobId, modelId) {
    setError("");
    setSuccess("");
    setPendingAction(`${jobId}:remove:${modelId}`);
    try {
      await removeModelFromJob(jobId, modelId);
      setJobs(await getJobs());
      setSuccess("Model removed from the job.");
    } catch (err) {
      setError(err.message);
    } finally {
      setPendingAction("");
    }
  }

  function toggleExpenses(jobId) {
    setError("");
    setSuccess("");
    if (String(selectedJobId) === String(jobId)) {
      setSelectedJobId(null);
      setExpensesLoading(false);
    } else {
      setExpensesLoading(true);
      setSelectedJobId(jobId);
    }
  }

  return (
    <div className="page">
      <h1>All Jobs</h1>
      <p className="subtitle">Manage job assignments and review expenses.</p>
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading ? (
        <p>Loading jobs...</p>
      ) : jobs.length === 0 ? (
        error ? null : <div className="card">There are no jobs yet.</div>
      ) : (
        <div className="job-list">
          {jobs.map((job) => {
            const jobId = job.jobId;
            const assignedModels = Array.isArray(job.models) ? job.models : [];
            const assignedIds = new Set(
              assignedModels.map((model) => String(model.modelId))
            );
            const availableModels = models.filter(
              (model) => !assignedIds.has(String(model.modelId))
            );
            const isSelected = String(selectedJobId) === String(jobId);

            return (
              <article className="card job-card" key={jobId}>
                <div className="job-card-header">
                  <div>
                    <h2>{jobName(job)}</h2>
                    <p className="subtitle">
                      {job.location || "Location not specified"}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => toggleExpenses(jobId)}
                  >
                    {isSelected ? "Hide expenses" : "View expenses"}
                  </button>
                </div>

                <p className="job-meta">
                  Start date: {formatDate(job.startDate)}
                  {job.days ? ` · ${job.days} day(s)` : ""}
                </p>
                {job.comments && <p className="job-comments">{job.comments}</p>}

                <h3>Assigned models</h3>
                {assignedModels.length === 0 ? (
                  <p>No models assigned to this job.</p>
                ) : (
                  <ul className="assigned-models">
                    {assignedModels.map((model) => (
                      <li key={model.modelId}>
                        <span>{modelName(model)}</span>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          disabled={
                            pendingAction ===
                            `${jobId}:remove:${model.modelId}`
                          }
                          onClick={() =>
                            handleRemoveModel(jobId, model.modelId)
                          }
                        >
                          {pendingAction ===
                          `${jobId}:remove:${model.modelId}`
                            ? "Removing..."
                            : "Remove"}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="job-assign-controls">
                  <div className="form-group">
                    <label htmlFor={`model-${jobId}`}>Add a model</label>
                    <select
                      id={`model-${jobId}`}
                      value={selectedModels[jobId] || ""}
                      onChange={(event) =>
                        setSelectedModels((current) => ({
                          ...current,
                          [jobId]: event.target.value,
                        }))
                      }
                    >
                      <option value="">Select a model</option>
                      {availableModels.map((model) => (
                        <option key={model.modelId} value={model.modelId}>
                          {modelName(model)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={
                      !selectedModels[jobId] ||
                      pendingAction === `${jobId}:add`
                    }
                    onClick={() => handleAddModel(jobId)}
                  >
                    {pendingAction === `${jobId}:add`
                      ? "Adding..."
                      : "Add model"}
                  </button>
                </div>

                {isSelected && (
                  <section className="job-expenses">
                    <h3>Expenses</h3>
                    {expensesLoading ? (
                      <p>Loading expenses...</p>
                    ) : expenses.length === 0 ? (
                      <p>No expenses for this job.</p>
                    ) : (
                      <div className="table-container">
                        <table>
                          <thead>
                            <tr>
                              <th>Date</th>
                              <th>Description</th>
                              <th>Amount</th>
                              <th>Model ID</th>
                            </tr>
                          </thead>
                          <tbody>
                            {expenses.map((expense, index) => (
                              <tr key={expenseKey(expense, index)}>
                                <td>{formatDate(expense.date)}</td>
                                <td>{expense.text}</td>
                                <td>
                                  {Number(expense.amount).toLocaleString(
                                    "da-DK",
                                    {
                                      style: "currency",
                                      currency: "DKK",
                                    }
                                  )}
                                </td>
                                <td>{expense.modelId}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

const EMPTY_EXPENSE = { date: "", text: "", amount: "" };

export function ModelJobsPage() {
  const { user } = useAuth();
  const modelId = user?.modelId;
  const [jobs, setJobs] = useState([]);
  const [expenseForms, setExpenseForms] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [pendingJobId, setPendingJobId] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadJobs() {
      if (!modelId) {
        setError("Could not determine the model ID from your login.");
        setLoading(false);
        return;
      }

      try {
        const data = await getJobs();
        if (!cancelled) setJobs(data);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadJobs();
    return () => {
      cancelled = true;
    };
  }, [modelId]);

  function updateExpense(jobId, field, value) {
    setExpenseForms((current) => ({
      ...current,
      [jobId]: {
        ...EMPTY_EXPENSE,
        ...current[jobId],
        [field]: value,
      },
    }));
  }

  async function handleAddExpense(event, jobId) {
    event.preventDefault();
    const form = expenseForms[jobId] || EMPTY_EXPENSE;
    setError("");
    setSuccess("");
    setPendingJobId(jobId);

    try {
      await addExpense({
        modelId,
        jobId,
        date: new Date(form.date).toISOString(),
        text: form.text.trim(),
        amount: Number(form.amount),
      });
      setExpenseForms((current) => ({ ...current, [jobId]: EMPTY_EXPENSE }));
      setSuccess(`Expense added to ${jobName(jobs.find((job) => job.jobId === jobId) || { jobId })}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setPendingJobId(null);
    }
  }

  return (
    <div className="page">
      <h1>My Jobs</h1>
      <p className="subtitle">View your assigned jobs and submit expenses.</p>
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading ? (
        <p>Loading your jobs...</p>
      ) : jobs.length === 0 ? (
        error ? null : <div className="card">You have no assigned jobs.</div>
      ) : (
        <div className="job-list">
          {jobs.map((job) => {
            const form = expenseForms[job.jobId] || EMPTY_EXPENSE;
            return (
              <article className="card job-card" key={job.jobId}>
                <h2>{jobName(job)}</h2>
                <p className="job-meta">
                  Start date: {formatDate(job.startDate)}
                  {job.days ? ` · ${job.days} day(s)` : ""}
                  {job.location ? ` · ${job.location}` : ""}
                </p>
                {job.comments && <p className="job-comments">{job.comments}</p>}

                <form
                  className="expense-form"
                  onSubmit={(event) => handleAddExpense(event, job.jobId)}
                >
                  <h3>Add an expense</h3>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor={`expense-date-${job.jobId}`}>Date *</label>
                      <input
                        id={`expense-date-${job.jobId}`}
                        type="date"
                        value={form.date}
                        onChange={(event) =>
                          updateExpense(job.jobId, "date", event.target.value)
                        }
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor={`expense-amount-${job.jobId}`}>
                        Amount (DKK) *
                      </label>
                      <input
                        id={`expense-amount-${job.jobId}`}
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={form.amount}
                        onChange={(event) =>
                          updateExpense(job.jobId, "amount", event.target.value)
                        }
                        required
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label htmlFor={`expense-text-${job.jobId}`}>
                      Description *
                    </label>
                    <input
                      id={`expense-text-${job.jobId}`}
                      maxLength={500}
                      value={form.text}
                      onChange={(event) =>
                        updateExpense(job.jobId, "text", event.target.value)
                      }
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={pendingJobId === job.jobId}
                  >
                    {pendingJobId === job.jobId
                      ? "Submitting..."
                      : "Add expense"}
                  </button>
                </form>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
