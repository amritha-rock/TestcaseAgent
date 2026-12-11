
from pydantic import BaseModel, Field
from typing import Optional, List


class ScenarioInput(BaseModel):
    scenario_id: Optional[str] = None
    scenario: str
    requirement_id: Optional[str] = None
    acceptance_criteria_id: List[str] = Field(default_factory=list)
    priority: Optional[str] = None
