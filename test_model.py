from app.models.test_case import TestCase

sample_test_case = {
    "test_case_id": "TC-LOGIN-001",
    "title": "Verify login with valid credentials",
    "requirement_id": "REQ-001",
    "scenario_id": "TS-LOGIN-001",
    "acceptance_criteria_id": ["AC-01"],
    "test_case_type": "Positive",
    "priority": "High",
    "test_level": "System",
    "test_environment": "QA",
    "preconditions": [
        "User account exists",
        "Login page is accessible"
    ],
    "test_data": {
        "email": "test@example.com",
        "password": "Test@123"
    },
    "execution_steps": [
        {
            "step": 1,
            "action": "Open the login page",
            "expected_result": "Login page is displayed"
        },
        {
            "step": 2,
            "action": "Enter valid credentials",
            "expected_result": "Credentials are accepted"
        }
    ],
    "overall_expected_result": "User successfully logs in"
}

test_case = TestCase(**sample_test_case)

print(test_case.model_dump_json(indent=4))
print("\nSUCCESS: Pydantic validation passed!")
