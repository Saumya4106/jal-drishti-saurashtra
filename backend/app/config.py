import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Jal-Drishti Saurashtra - Intelligent Drought & Groundwater Advisor"
    API_V1_STR: str = "/api"
    
    # IBM watsonx / IBM Granite LLM Credentials
    WATSONX_APIKEY: str = os.getenv("WATSONX_APIKEY", "")
    WATSONX_PROJECT_ID: str = os.getenv("WATSONX_PROJECT_ID", "")
    WATSONX_URL: str = os.getenv("WATSONX_URL", "https://us-south.ml.cloud.ibm.com")
    WATSONX_MODEL_ID: str = os.getenv("WATSONX_MODEL_ID", "ibm/granite-3-8b-instruct")
    
    # Fallback to local high-precision hydro reasoning if live credentials absent
    USE_MOCK_FALLBACK: bool = True

    class Config:
        env_file = ".env"
        extra = "allow"

settings = Settings()
