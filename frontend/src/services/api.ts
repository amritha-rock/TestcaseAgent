const API_BASE_URL = "http://127.0.0.1:8000";

export async function uploadDocument(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE_URL}/extract-document`, {
    method: "POST",
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Document upload failed");
  }

  return data;
}

export async function generateTestCases(scenario: {
  scenario_id: string;
  scenario: string;
  requirement_id?: string | null;
  acceptance_criteria_id: string[];
  priority?: string | null;
}) {
  const response = await fetch(`${API_BASE_URL}/generate-test-cases`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(scenario),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Test case generation failed");
  }

  return data;
}