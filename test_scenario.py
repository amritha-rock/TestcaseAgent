from app.models.scenario_input import ScenarioInput

sample = {
    "scenario_id": "TS-LOGIN-001",
    "scenario": "Verify login with valid credentials",
    "requirement_id": "REQ-001",
    "acceptance_criteria_id": ["AC-01"],
    "priority": "High"
}

scenario = ScenarioInput(**sample)

print(scenario.model_dump_json(indent=4))
print("\nSUCCESS: Scenario input validation passed!")