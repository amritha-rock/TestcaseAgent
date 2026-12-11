
import json
import re
import uuid

from pydantic import ValidationError

from app.models.scenario_input import ScenarioInput
from app.models.test_case import TestCase
from app.services.gemini_service import ask_gemini


class TestCaseGenerator:

    def generate(self, scenario: ScenarioInput):

        prompt = f"""
You are a senior software testing engineer responsible for
creating accurate, detailed software test cases.

YOUR TASK:
Generate detailed test cases for the given test scenario.
Follow the company's Template B.

INPUT INFORMATION:

Scenario ID: {scenario.scenario_id}
Scenario Description: {scenario.scenario}
Requirement ID: {scenario.requirement_id}
Acceptance Criteria IDs: {scenario.acceptance_criteria_id}
Priority: {scenario.priority}

IMPORTANT GENERATION RULES:

1. REQUIREMENT ACCURACY
- Use only the information explicitly provided.
- Never invent business rules, system behavior, validation rules,
  security rules, navigation paths, or acceptance criteria.
- Do not assume features that are not mentioned.
- Do not convert assumptions into expected results.

2. TEST CASE COVERAGE
- Generate positive test cases when supported by the scenario.
- Generate negative test cases only when failure conditions are specified.
- Generate boundary test cases only when boundaries or limits are provided.
- Generate security test cases only when security requirements are provided.
- Generate regression cases only when relevant existing behavior is identified.
- Do not generate irrelevant or repetitive test cases.

3. TEST DATA
- Use concrete test data only when supported by the scenario.
- You may use clearly illustrative sample values for ordinary inputs.
- Do not invent password policies, username formats, field limits,
  account states, or other business rules.
- If specific test data is unavailable, use an empty JSON object.

4. PRECONDITIONS
- Include only conditions explicitly stated or logically necessary
  to perform the described scenario.
- Do not invent additional system configurations or user permissions.

5. EXECUTION STEPS
- Write clear, numbered, executable steps.
- Each step must have an expected result.
- Avoid vague actions such as "perform the test".
- Do not assume buttons, pages, fields, or navigation destinations
  that are not identified in the scenario.

6. EXPECTED RESULTS
- Expected results must directly reflect the scenario and
  provided acceptance criteria.
- Do not assume redirects, notifications, dashboard displays,
  error messages, or other behavior unless specified.
- If an expected result cannot be determined, clearly state
  that clarification is required instead of guessing.

7. TEMPLATE B FIELDS
Every test case must include:
- test_case_id
- title
- requirement_id
- scenario_id
- acceptance_criteria_id
- test_case_type
- priority
- severity
- test_level
- test_environment
- preconditions
- test_data
- execution_steps
- expected_result
- actual_result
- execution_status
- defect_id
- evidence
- automation_status
- executed_by
- execution_date
- reviewed_by

8. EXECUTION STATUS
- actual_result must always be null.
- execution_status must always be "Not Run".
- defect_id, evidence, executed_by, execution_date and reviewed_by
  must remain null because the test cases have not been executed.
- automation_status should be "Candidate" unless automation
  suitability cannot be determined.

9. OUTPUT FORMAT
- Return ONLY a valid JSON array.
- Do not include Markdown code fences or explanations.
- Generate sequential test case IDs starting from TC-001.
- Use the exact scenario ID, requirement ID and acceptance criteria IDs
  provided in the input.
- Do not add extra fields outside the requested structure.

EXPECTED JSON STRUCTURE:

[
  {{
    "test_case_id": "TC-001",
    "title": "Descriptive test case title",
    "requirement_id": null,
    "scenario_id": "{scenario.scenario_id}",
    "acceptance_criteria_id": [],
    "test_case_type": "Positive",
    "priority": "High",
    "severity": "Major",
    "test_level": "System",
    "test_environment": null,
    "preconditions": [],
    "test_data": {{}},
    "execution_steps": [
      {{
        "step": 1,
        "action": "Specific action to perform",
        "expected_result": "Expected outcome based on provided information"
      }}
    ],
    "expected_result": "Overall expected outcome",
    "actual_result": null,
    "execution_status": "Not Run",
    "defect_id": null,
    "evidence": null,
    "automation_status": "Candidate",
    "executed_by": null,
    "execution_date": null,
    "reviewed_by": null
  }}
]
"""

        try:
            response = ask_gemini(prompt)

            # Remove Markdown code fences if returned by the model
            response = re.sub(
                r"^```(?:json)?\s*|\s*```$",
                "",
                response.strip(),
                flags=re.IGNORECASE
            )

            data = json.loads(response)

            if not isinstance(data, list):
                raise ValueError("Gemini must return a JSON array")

            test_cases = []

            for item in data:

                # Validate the generated test case
                test_case = TestCase.model_validate(item)

                # Assign a globally unique ID to every new test case
                unique_id = uuid.uuid4().hex[:8].upper()
                test_case.test_case_id = f"TC-{unique_id}"

                # Enforce execution-related fields on the backend
                test_case.actual_result = None
                test_case.execution_status = "Not Run"
                test_case.defect_id = None
                test_case.evidence = None
                test_case.executed_by = None
                test_case.execution_date = None
                test_case.reviewed_by = None

                test_cases.append(test_case)

            return test_cases

        except json.JSONDecodeError:
            raise ValueError("Gemini returned invalid JSON")

        except ValidationError as e:
            raise ValueError(
                f"Generated test cases failed validation: {e}"
            )

        except Exception as e:
            raise RuntimeError(
                f"Test case generation failed: {e}"
            )
