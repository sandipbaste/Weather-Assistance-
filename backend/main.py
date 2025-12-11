from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import uvicorn
from dotenv import load_dotenv
from weather_agent_simple import WeatherAgent
import os


load_dotenv()

app = FastAPI(
    title="Weather Assistant API - Real Temperatures",
    description="API for real weather temperatures using Google Gemini",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


weather_agent = WeatherAgent()


class QueryRequest(BaseModel):
    message: str
    conversation_id: Optional[str] = None


class QueryResponse(BaseModel):
    response: str
    conversation_id: Optional[str] = None


@app.get("/")
async def root():
    api_key_set = bool(os.getenv("OPENWEATHERMAP_API_KEY"))
    return {
        "message": "Weather Temperature API",
        "status": "running",
        "model": "gemini-2.5-flash",
        "weather_api_configured": api_key_set,
        "endpoints": ["/query", "/health", "/test-weather"]
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "weather-assistant"}


@app.get("/test-weather")
async def test_weather():
    """Test if weather API is working"""
    from weather_tool import get_weather_tool
    
    test_cities = ["Pune", "Mumbai", "Delhi"]
    results = {}
    
    for city in test_cities:
        temp = get_weather_tool.run(city)
        results[city] = temp
    
    return {
        "test_results": results,
        "openweathermap_key": "configured" if os.getenv("OPENWEATHERMAP_API_KEY") else "missing"
    }


@app.post("/query", response_model=QueryResponse)
async def process_query(request: QueryRequest):
    """
    Process a temperature query
    """
    try:
        print(f"\n=== NEW QUERY ===")
        print(f"Query: {request.message}")
        
        if not request.message.strip():
            raise HTTPException(status_code=400, detail="Message cannot be empty")

        response = await weather_agent.process_query(request.message)
        
        print(f"Final Response: {response}")
        print("=================\n")
        
        return QueryResponse(
            response=response,
            conversation_id=request.conversation_id
        )

    except Exception as e:
        print(f"API Error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    port = int(os.getenv("BACKEND_PORT", 8000))
    print(f"\n{'='*50}")
    print("Starting Weather Assistant Server")
    print(f"Port: {port}")
    print(f"Gemini Model: gemini-2.5-flash")
    print(f"Weather API Key: {'✓ Set' if os.getenv('OPENWEATHERMAP_API_KEY') else '✗ Missing'}")
    print(f"{'='*50}\n")
    
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=port,
        reload=True
    )