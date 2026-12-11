
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any


class TestStep(BaseModel):
    step: int
    action: str
    expected_result: str


class TestCase(BaseModel):
    test_case_id: str
    title: str

    requirement_id: Optional[str] = None
    scenario_id: Optional[str] = None
    acceptance_criteria_id: List[str] = Field(default_factory=list)

    test_case_type: str
    priority: str
    severity: Optional[str] = None
    test_level: str
    test_environment: Optional[str] = None

    preconditions: List[str] = Field(default_factory=list)
    test_data: Dict[str, Any] = Field(default_factory=dict)
    execution_steps: List[TestStep]
    expected_result: str

    actual_result: Optional[str] = None
    execution_status: str = "Not Run"
    defect_id: Optional[str] = None
    evidence: Optional[str] = None

    automation_status: str = "Candidate"
    executed_by: Optional[str] = None
    execution_date: Optional[str] = None
    reviewed_by: Optional[str] = None
