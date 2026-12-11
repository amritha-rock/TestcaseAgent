
import { useEffect, useRef, useState } from "react";
import "./App.css";

interface ExecutionStep {
  step?: number | string;
  action?: string;
  test_action?: string;
  expected_result?: string;
}

interface TestCase {
  test_case_id?: string;
  title: string;
  requirement_id?: string;
  user_story_id?: string;
  scenario_id?: string;
  acceptance_criteria_id?: string | string[];
  test_case_type?: string;
  priority?: string;
  severity?: string;
  test_level?: string;
  test_environment?: string;
  preconditions?: string[] | string;
  test_data?: string | object;
  execution_steps?: (ExecutionStep | string)[];
  expected_result?: string;
  actual_result?: string;
  execution_status?: string;
  defect_id?: string;
  evidence?: string;
  automation_status?: string;
  executed_by?: string;
  execution_date?: string;
  reviewed_by?: string;
}

type InputMode = "manual" | "file" | null;

const API_URL = "http://localhost:8000";

function App() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [inputMode, setInputMode] = useState<InputMode>(null);
  const [scenarioId, setScenarioId] = useState("");
  const [scenario, setScenario] = useState("");
  const [requirementId, setRequirementId] = useState("");
  const [acceptanceCriteria, setAcceptanceCriteria] = useState("");
  const [priority, setPriority] = useState("Medium");

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [previousTestCases, setPreviousTestCases] = useState<TestCase[]>([]);

  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [error, setError] = useState("");
  const [historyError, setHistoryError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  const [expandedCases, setExpandedCases] = useState<string[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  // Load previously saved test cases from the backend.
  const loadPreviousTestCases = async () => {
    setHistoryLoading(true);
    setHistoryError("");

    try {
      const response = await fetch(`${API_URL}/test-cases`);

      if (!response.ok) {
        throw new Error("Could not load saved test cases.");
      }

      const data = await response.json();

      const savedCases = Array.isArray(data)
        ? data
        : data.test_cases ?? data.data ?? [];

      setPreviousTestCases(savedCases);
    } catch (err) {
      setHistoryError(
        err instanceof Error
          ? err.message
          : "Unable to load previous test cases."
      );
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    loadPreviousTestCases();
  }, []);

  const handleFile = (file?: File) => {
    if (!file) return;

    setSelectedFile(file);
    setError("");
  };

  const removeFile = () => {
    setSelectedFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const selectMode = (mode: InputMode) => {
    setInputMode(mode);
    setError("");

    if (mode === "manual") {
      removeFile();
    } else {
      setScenario("");
      setAcceptanceCriteria("");
    }
  };

  const generateTestCases = async () => {
    if (!inputMode) {
      setError("Please choose Manual Entry or Upload a File.");
      return;
    }

    if (inputMode === "manual" && !scenario.trim()) {
      setError("Please enter your requirement details.");
      return;
    }

    if (inputMode === "file" && !selectedFile) {
      setError("Please upload a requirement document.");
      return;
    }

    setLoading(true);
    setError("");
    setTestCases([]);
    setExpandedCases([]);

    try {
      let response: Response;

      const criteria = acceptanceCriteria
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean);

      if (inputMode === "file" && selectedFile) {
        const formData = new FormData();

        formData.append("file", selectedFile);
        formData.append("scenario_id", scenarioId);
        formData.append("requirement_id", requirementId);
        formData.append(
          "acceptance_criteria_id",
          JSON.stringify(criteria)
        );
        formData.append("priority", priority);

        response = await fetch(
          `${API_URL}/generate-test-cases-from-file`,
          {
            method: "POST",
            body: formData,
          }
        );
      } else {
        const payload = {
          scenario_id: scenarioId || null,
          scenario,
          requirement_id: requirementId || null,
          acceptance_criteria_id: criteria,
          priority,
        };

        response = await fetch(`${API_URL}/generate-test-cases`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);

        throw new Error(
          errorData?.detail || `Server error: ${response.status}`
        );
      }

      const data = await response.json();

      const generatedCases = Array.isArray(data)
        ? data
        : data.test_cases ?? data.generated_test_cases ?? data.data ?? [];

      if (!Array.isArray(generatedCases)) {
        throw new Error("Invalid response received from backend.");
      }

      setTestCases(generatedCases);

      if (generatedCases.length === 0) {
        setError("No test cases were generated.");
      } else {
        setExpandedCases(
          generatedCases.map(
            (item: TestCase, index: number) =>
              item.test_case_id || `TC-${index + 1}`
          )
        );

        // Refresh the saved history after successful generation.
        await loadPreviousTestCases();
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleCase = (id: string) => {
    setExpandedCases((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const renderValue = (value: unknown) => {
    if (value === null || value === undefined || value === "") {
      return <span className="muted">Not available</span>;
    }

    if (Array.isArray(value)) {
      return (
        <ul className="value-list">
          {value.map((item, index) => (
            <li key={index}>{String(item)}</li>
          ))}
        </ul>
      );
    }

    if (typeof value === "object") {
      return (
        <pre className="json-value">
          {JSON.stringify(value, null, 2)}
        </pre>
      );
    }

    return String(value);
  };

  const renderSteps = (steps?: (ExecutionStep | string)[]) => {
    if (!steps || steps.length === 0) {
      return <span className="muted">No execution steps available.</span>;
    }

    return (
      <div className="step-table-wrapper">
        <table className="step-table">
          <thead>
            <tr>
              <th>Step</th>
              <th>Test Action</th>
              <th>Expected Result</th>
            </tr>
          </thead>

          <tbody>
            {steps.map((step, index) => {
              const isString = typeof step === "string";
              const item = isString ? null : step;

              return (
                <tr key={index}>
                  <td>{item?.step ?? index + 1}</td>
                  <td>
                    {isString
                      ? step
                      : item?.action ?? item?.test_action ?? "Not available"}
                  </td>
                  <td>
                    {isString
                      ? "Not specified"
                      : item?.expected_result ?? "Not available"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  const renderField = (label: string, value: unknown) => (
    <div className="output-row">
      <strong>{label}</strong>
      <span>{renderValue(value)}</span>
    </div>
  );

  // Download generated or saved test cases.
  const downloadFile = (
    cases: TestCase[],
    format: "json" | "csv",
    filename: string
  ) => {
    if (cases.length === 0) return;

    let content = "";
    let mimeType = "";

    if (format === "json") {
      content = JSON.stringify(cases, null, 2);
      mimeType = "application/json";
    } else {
      const headers = [
        "Test Case ID",
        "Title",
        "Requirement ID",
        "Scenario ID",
        "Test Case Type",
        "Priority",
        "Severity",
        "Test Level",
        "Preconditions",
        "Test Data",
        "Execution Steps",
        "Expected Result",
        "Actual Result",
        "Execution Status",
      ];

      const rows = cases.map((item) => [
        item.test_case_id,
        item.title,
        item.requirement_id || item.user_story_id,
        item.scenario_id,
        item.test_case_type,
        item.priority,
        item.severity,
        item.test_level,
        item.preconditions,
        item.test_data,
        item.execution_steps,
        item.expected_result,
        item.actual_result,
        item.execution_status,
      ]);

      const escapeCSV = (value: unknown) => {
        let text = "";

        if (value === null || value === undefined) {
          text = "";
        } else if (typeof value === "object") {
          text = JSON.stringify(value);
        } else {
          text = String(value);
        }

        return `"${text.replace(/"/g, '""')}"`;
      };

      content = [
        headers.map(escapeCSV).join(","),
        ...rows.map((row) => row.map(escapeCSV).join(",")),
      ].join("\n");

      mimeType = "text/csv;charset=utf-8;";
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${filename}.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  const filterCases = (cases: TestCase[]) => {
    return cases.filter((testCase) => {
      const search = searchTerm.toLowerCase().trim();

      const matchesSearch =
        (testCase.test_case_id || "").toLowerCase().includes(search) ||
        (testCase.title || "").toLowerCase().includes(search);

      const matchesType =
        typeFilter === "All" ||
        testCase.test_case_type === typeFilter;

      const matchesPriority =
        priorityFilter === "All" ||
        testCase.priority === priorityFilter;

      return matchesSearch && matchesType && matchesPriority;
    });
  };

  const filteredTestCases = filterCases(testCases);
  const filteredHistory = filterCases(previousTestCases);

  const renderTestCase = (testCase: TestCase, index: number) => {
    const id = testCase.test_case_id || `TC-${index + 1}`;
    const expanded = expandedCases.includes(id);

    return (
      <article className="test-card" key={`${id}-${index}`}>
        <div
          className="test-card-header"
          onClick={() => toggleCase(id)}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              toggleCase(id);
            }
          }}
          style={{ cursor: "pointer" }}
        >
          <div>
            <span className="test-id">{id}</span>
            <h3>{testCase.title}</h3>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <span className="priority-badge">
              {testCase.priority || "Medium"}
            </span>
            <span aria-label={expanded ? "Collapse" : "Expand"}>
              {expanded ? "−" : "+"}
            </span>
          </div>
        </div>

        {expanded && (
          <div>
            <h4 className="output-heading">Test Case Information</h4>

            <div className="output-table">
              {renderField("Test Case ID", testCase.test_case_id)}
              {renderField("Test Case Title", testCase.title)}
              {renderField(
                "Requirement / User Story ID",
                testCase.requirement_id || testCase.user_story_id
              )}
              {renderField("Test Scenario ID", testCase.scenario_id)}
              {renderField(
                "Acceptance Criteria ID",
                testCase.acceptance_criteria_id
              )}
              {renderField("Test Case Type", testCase.test_case_type)}
              {renderField("Priority", testCase.priority)}
              {renderField("Severity", testCase.severity)}
              {renderField("Test Level", testCase.test_level)}
              {renderField("Test Environment", testCase.test_environment)}
              {renderField("Preconditions", testCase.preconditions)}
              {renderField("Test Data", testCase.test_data)}
              {renderField("Expected Result", testCase.expected_result)}
            </div>

            <h4 className="output-heading">Execution Steps</h4>
            {renderSteps(testCase.execution_steps)}

            <h4 className="output-heading">Execution & Review Details</h4>

            <div className="output-table">
              {renderField(
                "Actual Result",
                testCase.actual_result || "Not executed yet"
              )}
              {renderField(
                "Execution Status",
                testCase.execution_status || "Not Run"
              )}
              {renderField("Defect ID", testCase.defect_id)}
              {renderField("Evidence", testCase.evidence)}
              {renderField(
                "Automation Status",
                testCase.automation_status
              )}
              {renderField("Executed By", testCase.executed_by)}
              {renderField("Execution Date", testCase.execution_date)}
              {renderField("Reviewed By", testCase.reviewed_by)}
            </div>
          </div>
        )}
      </article>
    );
  };

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <img
  src="/logo.jpg"
  alt="Testcase Agent"
  className="brand-mark"
/>
          <div>
            <h1>Testcase Agent</h1>
            <span>INTELLIGENT TEST GENERATION</span>
          </div>
        </div>

        <div className="header-status">
          <span className="status-dot"></span>
          AI POWERED
        </div>
      </header>

      <main className="container">
        <section className="intro">
          <div className="eyebrow">
            QUALITY ASSURANCE / TEST CASE DESIGN
          </div>

          <h2>
            Turn requirements into
            <br />
            <span>smarter test cases.</span>
          </h2>

          <p>
            Generate structured, detailed test cases following
            the Template B QA standard.
          </p>
        </section>

        <section className="form-card">
          <div className="section-heading">
            <div>
              <span className="section-number">01 / INPUT</span>
              <h3>Requirement details</h3>
              <p>Choose how you want to provide your requirements.</p>
            </div>

            <span className="required-note">
              * Required: Scenario description or document
            </span>
          </div>

          <div className="mode-grid">
            <button
              type="button"
              className={`mode-card ${inputMode === "manual" ? "active" : ""}`}
              onClick={() => selectMode("manual")}
            >
              <span className="mode-icon">✎</span>
              <strong>Enter Manually</strong>
              <span>Type your requirement and acceptance criteria.</span>
              <small>MANUAL INPUT →</small>
            </button>

            <button
              type="button"
              className={`mode-card ${inputMode === "file" ? "active" : ""}`}
              onClick={() => selectMode("file")}
            >
              <span className="mode-icon">↥</span>
              <strong>Upload a File</strong>
              <span>Upload your requirement document.</span>
              <small>DOCUMENT UPLOAD →</small>
            </button>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="scenarioId">
                Test Scenario ID <span className="optional-label">OPTIONAL</span>
              </label>
              <input
                id="scenarioId"
                type="text"
                placeholder="e.g. TS-LOGIN-001"
                value={scenarioId}
                onChange={(e) => setScenarioId(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="requirementId">
                Requirement / User Story ID{" "}
                <span className="optional-label">OPTIONAL</span>
              </label>
              <input
                id="requirementId"
                type="text"
                placeholder="e.g. REQ-LOGIN"
                value={requirementId}
                onChange={(e) => setRequirementId(e.target.value)}
              />
            </div>
          </div>

          {inputMode === "manual" && (
            <>
              <div className="form-group">
                <label htmlFor="scenario">Requirement / Scenario *</label>
                <textarea
                  id="scenario"
                  placeholder="Describe the feature, user journey and expected behaviour..."
                  value={scenario}
                  onChange={(e) => setScenario(e.target.value)}
                  rows={5}
                />
                <span className="field-hint">
                  Provide sufficient details to generate accurate test cases.
                </span>
              </div>

              <div className="form-group">
                <label htmlFor="acceptanceCriteria">
                  Acceptance Criteria IDs{" "}
                  <span className="optional-label">OPTIONAL</span>
                </label>
                <textarea
                  id="acceptanceCriteria"
                  placeholder={"Enter one ID per line\nAC-01\nAC-02\nAC-03"}
                  value={acceptanceCriteria}
                  onChange={(e) => setAcceptanceCriteria(e.target.value)}
                  rows={3}
                />
              </div>
            </>
          )}

          {inputMode === "file" && (
            <>
              <div className="upload-divider">
                <span>UPLOAD REQUIREMENT DOCUMENT</span>
              </div>

              <div
                className={`upload-area ${isDragging ? "dragging" : ""}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleFile(e.dataTransfer.files[0]);
                }}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  hidden
                  onChange={(e) => handleFile(e.target.files?.[0])}
                />

                {selectedFile ? (
                  <div className="selected-file">
                    <div className="file-icon">FILE</div>
                    <div className="file-information">
                      <strong>{selectedFile.name}</strong>
                      <span>
                        {(selectedFile.size / 1024).toFixed(1)} KB · Ready to upload
                      </span>
                    </div>
                    <button
                      type="button"
                      className="remove-file"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFile();
                      }}
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="upload-icon">↥</div>
                    <strong>Drop your file here or browse</strong>
                    <p>Choose a requirement document from your computer.</p>
                    <span className="browse-label">BROWSE FILES</span>
                  </>
                )}
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="priority">Generation Priority</label>
            <select
              id="priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
          </div>

          {error && <div className="error">{error}</div>}

          <button
            className="generate-btn"
            onClick={generateTestCases}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="button-spinner"></span>
                Generating test cases...
              </>
            ) : (
              <>
                <span>✦</span>
                Generate detailed test cases
                <span className="button-arrow">→</span>
              </>
            )}
          </button>

          <p className="privacy-note">
            Generated output follows Template B – Detailed Test Case Design.
          </p>
        </section>

        {loading && (
          <div className="loading">
            <div className="spinner"></div>
            <h3>Creating your test cases</h3>
            <p>Your AI agent is analysing the requirements...</p>
          </div>
        )}

        {testCases.length > 0 && (
          <section className="results">
            <div className="results-header">
              <div>
                <span className="section-number">02 / OUTPUT</span>
                <h2>Template B – Detailed Test Case Design</h2>
                <p>{testCases.length} detailed test cases generated.</p>
              </div>

              <button
                className="clear-btn"
                onClick={() => setTestCases([])}
              >
                Clear results
              </button>
            </div>

            <div className="download-actions">
              <button
                className="clear-btn"
                onClick={() =>
                  downloadFile(testCases, "csv", "generated-test-cases")
                }
              >
                Download CSV
              </button>
              <button
                className="clear-btn"
                onClick={() =>
                  downloadFile(testCases, "json", "generated-test-cases")
                }
              >
                Download JSON
              </button>
            </div>

            {testCases.map(renderTestCase)}
          </section>
        )}

        <section className="results">
          <div className="results-header">
            <div>
              <span className="section-number">03 / HISTORY</span>
              <h2>Previously Generated Test Cases</h2>
              <p>
                Access your previously saved test cases.
              </p>
            </div>

            <button
              className="clear-btn"
              onClick={() => setShowHistory((previous) => !previous)}
            >
              {showHistory ? "Hide history" : "View history"}
            </button>
          </div>

          {showHistory && (
            <>
              <button
                className="clear-btn"
                onClick={loadPreviousTestCases}
                disabled={historyLoading}
              >
                {historyLoading ? "Refreshing..." : "Refresh history"}
              </button>

              {historyError && <div className="error">{historyError}</div>}

              {historyLoading ? (
                <p className="mode-hint">Loading saved test cases...</p>
              ) : previousTestCases.length === 0 ? (
                <p className="mode-hint">
                  No previously saved test cases were found.
                </p>
              ) : (
                <>
                  <p className="mode-hint">
                    {previousTestCases.length} saved test cases.
                  </p>

                  <div className="download-actions">
                    <button
                      className="clear-btn"
                      onClick={() =>
                        downloadFile(
                          previousTestCases,
                          "csv",
                          "saved-test-cases"
                        )
                      }
                    >
                      Download history CSV
                    </button>
                    <button
                      className="clear-btn"
                      onClick={() =>
                        downloadFile(
                          previousTestCases,
                          "json",
                          "saved-test-cases"
                        )
                      }
                    >
                      Download history JSON
                    </button>
                  </div>

                  {previousTestCases.map(renderTestCase)}
                </>
              )}
            </>
          )}
        </section>
      </main>

      <footer>
        <span>TESTCASE AGENT</span>
        <span>INTELLIGENT QUALITY ASSURANCE</span>
      </footer>
    </div>
  );
}

export default App;
